DELETE FROM flashcards
WHERE note_id IS NULL;

DROP INDEX flashcards_user_id_idx;

ALTER TABLE flashcards
    ALTER COLUMN note_id SET NOT NULL,
    ALTER COLUMN topic_id SET NOT NULL,
    DROP CONSTRAINT flashcards_user_id_fkey,
    DROP COLUMN user_id;
