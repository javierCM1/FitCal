CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'USER',
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    gender VARCHAR(30) DEFAULT 'masculino',
    age INTEGER DEFAULT 25,
    weight_kg DOUBLE PRECISION DEFAULT 70.0,
    height_cm DOUBLE PRECISION DEFAULT 175.0,
    activity_level VARCHAR(50) DEFAULT 'moderado',
    health_goal VARCHAR(50) DEFAULT 'mantener',
    diet_preference VARCHAR(50) DEFAULT 'omnivoro',
    dietary_restrictions TEXT,
    additional_info TEXT,
    avatar_url VARCHAR(500),
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE foods (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    calories DOUBLE PRECISION NOT NULL,
    protein DOUBLE PRECISION NOT NULL,
    fat DOUBLE PRECISION NOT NULL,
    carbs DOUBLE PRECISION NOT NULL,
    category VARCHAR(100) NOT NULL,
    serving_size VARCHAR(100),
    diet VARCHAR(50)
);

CREATE TABLE recipes (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    ingredients TEXT NOT NULL,
    preparation TEXT NOT NULL,
    prep_time_minutes INTEGER NOT NULL,
    calories INTEGER NOT NULL,
    image_url VARCHAR(500)
);

CREATE TABLE exercises (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(500)
);

CREATE TABLE meal_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    food_id BIGINT NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    meal_type VARCHAR(50) NOT NULL,
    servings DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workout_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    exercise_id BIGINT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    routine_name VARCHAR(120) NOT NULL,
    day_of_week VARCHAR(20) NOT NULL,
    sets INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    rest_minutes DOUBLE PRECISION NOT NULL,
    is_template BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_meal_logs_user_date ON meal_logs(user_id, log_date);
CREATE INDEX idx_workout_logs_user_routine ON workout_logs(user_id, routine_name, day_of_week);
CREATE INDEX idx_workout_logs_template ON workout_logs(is_template, routine_name, day_of_week);
CREATE INDEX idx_foods_name ON foods(LOWER(name));
CREATE INDEX idx_exercises_name ON exercises(LOWER(name));
CREATE INDEX idx_recipes_name ON recipes(LOWER(name));
