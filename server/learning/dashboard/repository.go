package dashboard

import (
	"github.com/YehudaBayana/second-brain/server/learning/flashcards"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	db    *pgxpool.Pool
	cards *flashcards.Repository
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{db: db, cards: flashcards.NewRepository(db)}
}

// type learningStats = models.Stats
