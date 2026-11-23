package flashcards

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrInvalidGrade = errors.New("invalid flashcard grade")

var reviewIntervals = [...]int{1, 3, 7, 14, 30}

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{db: db}
}

type CreateInput struct {
	UserID        uuid.UUID
	NoteID        *uuid.UUID
	TopicID       *uuid.UUID
	TopicName     string
	NoteTitle     string
	FrontQuestion string
	BackAnswer    string
}

func (repository *Repository) Create(ctx context.Context, tx pgx.Tx, input CreateInput) (Flashcard, error) {
	var card Flashcard
	err := tx.QueryRow(ctx, `
		INSERT INTO flashcards (user_id, note_id, topic_id, front_question, back_answer, next_review_date)
		VALUES ($1, $2, $3, $4, $5, CURRENT_DATE + 1)
		RETURNING id, memory_level, next_review_date::text`,
		input.UserID, input.NoteID, input.TopicID, input.FrontQuestion, input.BackAnswer,
	).Scan(&card.ID, &card.MemoryLevel, &card.NextReviewDate)
	if err != nil {
		return Flashcard{}, err
	}
	card.NoteID = input.NoteID
	card.TopicName = input.TopicName
	card.NoteTitle = input.NoteTitle
	card.FrontQuestion = input.FrontQuestion
	card.BackAnswer = input.BackAnswer
	return card, nil
}

func (repository *Repository) CreateForUser(
	ctx context.Context,
	userID uuid.UUID,
	noteID *uuid.UUID,
	frontQuestion, backAnswer string,
) (Flashcard, error) {
	tx, err := repository.db.Begin(ctx)
	if err != nil {
		return Flashcard{}, err
	}
	defer tx.Rollback(ctx)

	input := CreateInput{
		UserID:        userID,
		NoteID:        noteID,
		FrontQuestion: frontQuestion,
		BackAnswer:    backAnswer,
	}
	if noteID != nil {
		var topicID uuid.UUID
		err := tx.QueryRow(ctx, `
			SELECT n.topic_id, t.name, n.title
			FROM notes n
			JOIN topics t ON t.id = n.topic_id
			WHERE n.id = $1 AND n.user_id = $2`,
			*noteID, userID,
		).Scan(&topicID, &input.TopicName, &input.NoteTitle)
		if err != nil {
			return Flashcard{}, err
		}
		input.TopicID = &topicID
	}

	card, err := repository.Create(ctx, tx, input)
	if err != nil {
		return Flashcard{}, fmt.Errorf("create flashcard: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return Flashcard{}, err
	}
	return card, nil
}

func (repository *Repository) ListAll(ctx context.Context, userID uuid.UUID) ([]Flashcard, error) {
	rows, err := repository.db.Query(ctx, `
		SELECT f.id, f.note_id, COALESCE(t.name, ''), COALESCE(n.title, ''),
		       f.front_question, f.back_answer,
		       f.memory_level, f.next_review_date::text
		FROM flashcards f
		LEFT JOIN notes n ON n.id = f.note_id
		LEFT JOIN topics t ON t.id = f.topic_id
		WHERE f.user_id = $1
		ORDER BY f.next_review_date, f.id`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scan(rows)
}

func (repository *Repository) ListByNote(ctx context.Context, userID, noteID uuid.UUID) ([]Flashcard, error) {
	rows, err := repository.db.Query(ctx, `
		SELECT f.id, f.note_id, COALESCE(t.name, ''), COALESCE(n.title, ''),
		       f.front_question, f.back_answer,
		       f.memory_level, f.next_review_date::text
		FROM flashcards f
		JOIN notes n ON n.id = f.note_id
		LEFT JOIN topics t ON t.id = f.topic_id
		WHERE f.note_id = $1 AND f.user_id = $2
		ORDER BY f.next_review_date, f.id`, noteID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scan(rows)
}

func (repository *Repository) ListDue(ctx context.Context, userID uuid.UUID) ([]Flashcard, error) {
	rows, err := repository.db.Query(ctx, `
		SELECT f.id, f.note_id, COALESCE(t.name, ''), COALESCE(n.title, ''),
		       f.front_question,
		       f.back_answer, f.memory_level, f.next_review_date::text
		FROM flashcards f
		LEFT JOIN notes n ON n.id = f.note_id
		LEFT JOIN topics t ON t.id = f.topic_id
		WHERE f.user_id = $1 AND f.next_review_date <= CURRENT_DATE
		ORDER BY f.next_review_date, f.memory_level, f.id`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scan(rows)
}

func (repository *Repository) GradeReview(ctx context.Context, userID, cardID uuid.UUID, grade Grade) (int, int, error) {
	if !IsValidGrade(string(grade)) {
		return 0, 0, ErrInvalidGrade
	}

	tx, err := repository.db.Begin(ctx)
	if err != nil {
		return 0, 0, err
	}
	defer tx.Rollback(ctx)

	var level int
	err = tx.QueryRow(ctx, `
		SELECT f.memory_level
		FROM flashcards f
		WHERE f.id = $1 AND f.user_id = $2
		FOR UPDATE`, cardID, userID).Scan(&level)
	if err != nil {
		return 0, 0, err
	}

	nextLevel := nextMemoryLevel(level, grade)
	days := reviewIntervals[nextLevel-1]
	command, err := tx.Exec(ctx, `
		UPDATE flashcards f
		SET memory_level = $1, next_review_date = CURRENT_DATE + $2::int
		WHERE f.id = $3 AND f.user_id = $4`,
		nextLevel, days, cardID, userID)
	if err != nil {
		return 0, 0, err
	}
	if command.RowsAffected() == 0 {
		return 0, 0, pgx.ErrNoRows
	}
	if err := tx.Commit(ctx); err != nil {
		return 0, 0, err
	}
	return nextLevel, days, nil
}

func (repository *Repository) CountForUser(ctx context.Context, userID uuid.UUID) (int, int, error) {
	var total, due int
	err := repository.db.QueryRow(ctx, `
		SELECT count(*), count(*) FILTER (WHERE f.next_review_date <= CURRENT_DATE)
		FROM flashcards f
		WHERE f.user_id = $1`, userID,
	).Scan(&total, &due)
	return total, due, err
}

func nextMemoryLevel(current int, grade Grade) int {
	switch grade {
	case GradeForgot:
		return 1
	case GradeTooEasy:
		if current+2 > len(reviewIntervals) {
			return len(reviewIntervals)
		}
		return current + 2
	default:
		if current+1 > len(reviewIntervals) {
			return len(reviewIntervals)
		}
		return current + 1
	}
}

func scan(rows pgx.Rows) ([]Flashcard, error) {
	cards := make([]Flashcard, 0)
	for rows.Next() {
		var card Flashcard
		if err := rows.Scan(&card.ID, &card.NoteID, &card.TopicName, &card.NoteTitle,
			&card.FrontQuestion, &card.BackAnswer, &card.MemoryLevel, &card.NextReviewDate); err != nil {
			return nil, err
		}
		cards = append(cards, card)
	}
	return cards, rows.Err()
}
