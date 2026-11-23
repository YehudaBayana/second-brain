package flashcards

import "testing"

func TestNextMemoryLevel(t *testing.T) {
	tests := []struct {
		name    string
		current int
		grade   Grade
		want    int
	}{
		{name: "forgot resets", current: 4, grade: GradeForgot, want: 1},
		{name: "got it advances", current: 1, grade: GradeGotIt, want: 2},
		{name: "too easy skips a level", current: 1, grade: GradeTooEasy, want: 3},
		{name: "got it caps at final level", current: 5, grade: GradeGotIt, want: 5},
		{name: "too easy caps at final level", current: 4, grade: GradeTooEasy, want: 5},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if got := nextMemoryLevel(test.current, test.grade); got != test.want {
				t.Fatalf("nextMemoryLevel(%d, %q) = %d, want %d", test.current, test.grade, got, test.want)
			}
		})
	}
}

func TestIsValidGrade(t *testing.T) {
	for _, grade := range []string{"forgot", "got_it", "too_easy"} {
		if !IsValidGrade(grade) {
			t.Errorf("IsValidGrade(%q) = false, want true", grade)
		}
	}
	if IsValidGrade("invalid") {
		t.Error(`IsValidGrade("invalid") = true, want false`)
	}
}

func TestReviewIntervals(t *testing.T) {
	want := [...]int{1, 3, 7, 14, 30}
	if reviewIntervals != want {
		t.Fatalf("reviewIntervals = %v, want %v", reviewIntervals, want)
	}
}
