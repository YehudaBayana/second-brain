package dashboard

import (
	"context"

	"github.com/YehudaBayana/second-brain/server/learning/flashcards"
	"github.com/YehudaBayana/second-brain/server/learning/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	db    *pgxpool.Pool
	cards *flashcards.Repository
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{db: db, cards: flashcards.NewRepository(db)}
}

type learningStats = models.Stats

func (repository *Repository) LoadStats(ctx context.Context, userID uuid.UUID) (learningStats, error) {
	var stats learningStats
	var err error
	stats.Cards, stats.DueToday, err = repository.cards.CountForUser(ctx, userID)
	if err != nil {
		return learningStats{}, err
	}
	err = repository.db.QueryRow(ctx, `
		SELECT
			(SELECT count(*) FROM notes WHERE user_id = $1),
			(SELECT count(*) FROM topics WHERE user_id = $1)`, userID,
	).Scan(&stats.Notes, &stats.TopicCount)
	return stats, err
}
