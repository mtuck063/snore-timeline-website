CREATE TABLE shared_prompts (
    id     INTEGER PRIMARY KEY,
    sent   TEXT NOT NULL DEFAULT (date('now')),
    prompt TEXT NOT NULL,
    credit TEXT NOT NULL DEFAULT ''
);
