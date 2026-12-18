package flashcards

import "net/http"

func (api *API) RegisterRoutes(
	mux *http.ServeMux,
	protected func(http.Handler) http.Handler,
	protectedWrite func(http.Handler) http.Handler,
) {
	mux.Handle("GET /api/flashcards/all", protected(http.HandlerFunc(api.HandleGetFlashcards)))
	mux.Handle("POST /api/flashcards", protectedWrite(http.HandlerFunc(api.HandleCreateFlashcard)))
	mux.Handle("DELETE /api/flashcards/{cardID}", protectedWrite(http.HandlerFunc(api.HandleDeleteFlashcard)))
}
