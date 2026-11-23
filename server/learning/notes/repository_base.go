package notes

import (
	"errors"

	"github.com/YehudaBayana/second-brain/server/learning/flashcards"
	"github.com/jackc/pgx/v5/pgxpool"
)

var errSaveQuizCards = errors.New("save quiz cards")

type Repository struct {
	db    *pgxpool.Pool
	cards *flashcards.Repository
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{db: db, cards: flashcards.NewRepository(db)}
}
