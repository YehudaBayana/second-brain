package flashcards

import (
	"errors"
	"log"
	"net/http"
	"strings"

	"github.com/YehudaBayana/second-brain/server/auth"
	"github.com/YehudaBayana/second-brain/server/learning/httpapi"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func (api *API) HandleGetFlashcards(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFrom(r.Context())
	if !ok {
		httpapi.WriteError(w, http.StatusUnauthorized, "authentication required")
		return
	}
	cards, err := api.repository.ListAll(r.Context(), userID)
	if err != nil {
		log.Printf("Load flashcards: %v", err)
		httpapi.WriteError(w, http.StatusInternalServerError, "could not load flashcards")
		return
	}
	httpapi.WriteJSON(w, http.StatusOK, cards)
}

func (api *API) HandleCreateFlashcard(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFrom(r.Context())
	if !ok {
		httpapi.WriteError(w, http.StatusUnauthorized, "authentication required")
		return
	}
	var input struct {
		NoteID        *string `json:"noteId"`
		FrontQuestion string  `json:"frontQuestion"`
		BackAnswer    string  `json:"backAnswer"`
	}
	if !httpapi.DecodeJSON(w, r, &input) {
		return
	}
	input.FrontQuestion = strings.TrimSpace(input.FrontQuestion)
	input.BackAnswer = strings.TrimSpace(input.BackAnswer)
	if input.FrontQuestion == "" || input.BackAnswer == "" {
		httpapi.WriteError(w, http.StatusUnprocessableEntity, "frontQuestion and backAnswer are required")
		return
	}

	var noteID *uuid.UUID
	if input.NoteID != nil {
		parsedNoteID, err := uuid.Parse(*input.NoteID)
		if err != nil {
			httpapi.WriteError(w, http.StatusUnprocessableEntity, "invalid note id")
			return
		}
		noteID = &parsedNoteID
	}

	card, err := api.repository.CreateForUser(
		r.Context(), userID, noteID, input.FrontQuestion, input.BackAnswer,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		httpapi.WriteError(w, http.StatusNotFound, "note not found")
		return
	}
	if err != nil {
		log.Printf("Create flashcard: %v", err)
		httpapi.WriteError(w, http.StatusInternalServerError, "could not create flashcard")
		return
	}
	httpapi.WriteJSON(w, http.StatusCreated, card)
}

func (api *API) HandleDueReviews(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFrom(r.Context())
	if !ok {
		httpapi.WriteError(w, http.StatusUnauthorized, "authentication required")
		return
	}
	cards, err := api.repository.ListDue(r.Context(), userID)
	if err != nil {
		log.Printf("Load due reviews: %v", err)
		httpapi.WriteError(w, http.StatusInternalServerError, "could not load review cards")
		return
	}
	httpapi.WriteJSON(w, http.StatusOK, cards)
}

func (api *API) HandleGradeReview(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFrom(r.Context())
	if !ok {
		httpapi.WriteError(w, http.StatusUnauthorized, "authentication required")
		return
	}
	cardID, err := uuid.Parse(r.PathValue("cardID"))
	if err != nil {
		httpapi.WriteError(w, http.StatusUnprocessableEntity, "invalid card id")
		return
	}
	var input struct {
		Grade string `json:"grade"`
	}
	if !httpapi.DecodeJSON(w, r, &input) {
		return
	}
	if !IsValidGrade(input.Grade) {
		httpapi.WriteError(w, http.StatusUnprocessableEntity, "choose forgot, got_it, or too_easy")
		return
	}
	nextLevel, days, err := api.repository.GradeReview(r.Context(), userID, cardID, Grade(input.Grade))
	if errors.Is(err, pgx.ErrNoRows) {
		httpapi.WriteError(w, http.StatusNotFound, "review card not found")
		return
	}
	if err != nil {
		log.Printf("Grade review card: %v", err)
		httpapi.WriteError(w, http.StatusInternalServerError, "could not update review card")
		return
	}
	httpapi.WriteJSON(w, http.StatusOK, map[string]any{
		"memoryLevel":      nextLevel,
		"nextReviewInDays": days,
	})
}

func (api *API) HandleDeleteFlashcard(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFrom(r.Context())
	if !ok {
		httpapi.WriteError(w, http.StatusUnauthorized, "authentication required")
		return
	}
	cardID, err := uuid.Parse(r.PathValue("cardID"))
	if err != nil {
		httpapi.WriteError(w, http.StatusUnprocessableEntity, "invalid card id")
		return
	}
	deleted, err := api.repository.DeleteForUser(r.Context(), userID, cardID)
	if err != nil {
		log.Printf("Delete flashcard: %v", err)
		httpapi.WriteError(w, http.StatusInternalServerError, "could not delete flashcard")
		return
	}
	if !deleted {
		httpapi.WriteError(w, http.StatusNotFound, "flashcard not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
