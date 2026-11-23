package flashcards

import "github.com/google/uuid"

type Flashcard struct {
	ID             uuid.UUID  `json:"id"`
	NoteID         *uuid.UUID `json:"noteId"`
	TopicName      string     `json:"topicName"`
	NoteTitle      string     `json:"noteTitle"`
	FrontQuestion  string     `json:"frontQuestion"`
	BackAnswer     string     `json:"backAnswer"`
	MemoryLevel    int        `json:"memoryLevel"`
	NextReviewDate string     `json:"nextReviewDate"`
}

type Draft struct {
	Front string `json:"front"`
	Back  string `json:"back"`
}

type Grade string

const (
	GradeForgot  Grade = "forgot"
	GradeGotIt   Grade = "got_it"
	GradeTooEasy Grade = "too_easy"
)

func IsValidGrade(grade string) bool {
	return Grade(grade) == GradeForgot || Grade(grade) == GradeGotIt || Grade(grade) == GradeTooEasy
}
