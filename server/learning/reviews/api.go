package reviews

import (
	"github.com/YehudaBayana/second-brain/server/learning/flashcards"
	"github.com/jackc/pgx/v5/pgxpool"
)

type API struct {
	repository *flashcards.Repository
}

func NewAPI(db *pgxpool.Pool) *API {
	return &API{repository: flashcards.NewRepository(db)}
}
