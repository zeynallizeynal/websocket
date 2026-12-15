CREATE TABLE IF NOT EXISTS users
(
    id         UUID PRIMARY KEY         DEFAULT uuidv7(),
    name       TEXT NOT NULL,
    email      TEXT NOT NULL UNIQUE,
    password   TEXT NOT NULL
        CONSTRAINT min_password_length CHECK ( char_length(password) >= 6 ),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE
);

INSERT INTO users (name, email, password)
VALUES ('Zeynal', 'zeynal@gmail.com', 'zeynal')
RETURNING *;

CREATE TABLE IF NOT EXISTS sessions
(
    id             UUID PRIMARY KEY                  DEFAULT uuidv7(),
    user_id        UUID                     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash     TEXT                     NOT NULL UNIQUE,
    expires_at     TIMESTAMP WITH TIME ZONE NOT NULL,
    last_active_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    ip_address     TEXT,
    user_agent     TEXT,
    created_at     TIMESTAMP WITH TIME ZONE          DEFAULT now()
);