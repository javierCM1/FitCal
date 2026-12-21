CREATE TABLE workout_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    routine_name VARCHAR(120) NOT NULL DEFAULT 'Entrenamiento Libre',
    day_of_week VARCHAR(20),
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMP,
    notes TEXT
);

CREATE TABLE workout_set_logs (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id BIGINT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    set_number INTEGER NOT NULL,
    weight_kg DOUBLE PRECISION NOT NULL,
    reps INTEGER NOT NULL,
    rest_seconds_actual INTEGER,
    notes VARCHAR(255),
    logged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workout_sessions_user_started ON workout_sessions(user_id, started_at DESC);
CREATE INDEX idx_workout_set_logs_session ON workout_set_logs(session_id, logged_at ASC);
CREATE INDEX idx_workout_set_logs_user_exercise ON workout_set_logs(user_id, exercise_id, logged_at DESC);
CREATE INDEX idx_workout_set_logs_user_logged ON workout_set_logs(user_id, logged_at DESC);
