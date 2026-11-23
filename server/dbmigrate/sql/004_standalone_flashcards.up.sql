ALTER TABLE flashcards ADD COLUMN user_id uuid;

UPDATE flashcards f
SET user_id = n.user_id
FROM notes n
WHERE n.id = f.note_id;

ALTER TABLE flashcards
    ALTER COLUMN user_id SET NOT NULL,
    ADD CONSTRAINT flashcards_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    ALTER COLUMN note_id DROP NOT NULL,
    ALTER COLUMN topic_id DROP NOT NULL;

CREATE INDEX flashcards_user_id_idx ON flashcards(user_id);
