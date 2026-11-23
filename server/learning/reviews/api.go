package reviews

import (
	"github.com/YehudaBayana/second-brain/server/learning/flashcards"
)

type API struct {
	flashcards *flashcards.API
}

func NewAPI(flashcardsAPI *flashcards.API) *API {
	return &API{flashcards: flashcardsAPI}
}
