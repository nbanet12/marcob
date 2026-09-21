-- MySQL 8 / Hibernate UUID binary(16) mapping.
-- Back up the database, inspect existing column types, and apply once before deploying with ddl-auto=validate.
-- Existing development databases using ddl-auto=update may already contain these objects.
ALTER TABLE app_users ADD COLUMN phone_verified_at datetime(6) NULL;

CREATE TABLE IF NOT EXISTS auth_refresh_sessions (
    id binary(16) NOT NULL PRIMARY KEY,
    user_id binary(16) NOT NULL,
    token_hash varchar(64) NOT NULL UNIQUE,
    expires_at datetime(6) NOT NULL,
    persistent bit NOT NULL,
    INDEX idx_refresh_user (user_id)
);
CREATE TABLE IF NOT EXISTS auth_social_identities (
    id binary(16) NOT NULL PRIMARY KEY,
    provider varchar(20) NOT NULL,
    subject varchar(255) NOT NULL,
    user_id binary(16) NOT NULL,
    UNIQUE KEY uk_social_provider_subject (provider, subject)
);
CREATE TABLE IF NOT EXISTS auth_oauth_attempts (
    state_hash varchar(64) NOT NULL PRIMARY KEY,
    provider varchar(20) NOT NULL,
    expires_at datetime(6) NOT NULL,
    remember_me bit NOT NULL,
    next_path varchar(2048) NOT NULL,
    used_at datetime(6) NULL
);
CREATE TABLE IF NOT EXISTS auth_phone_challenges (
    id binary(16) NOT NULL PRIMARY KEY,
    user_id binary(16) NOT NULL,
    phone varchar(20) NOT NULL,
    code_hash varchar(100) NOT NULL,
    created_at datetime(6) NOT NULL,
    expires_at datetime(6) NOT NULL,
    attempts int NOT NULL,
    used_at datetime(6) NULL,
    INDEX idx_phone_user_created (user_id, created_at),
    INDEX idx_phone_created (phone, created_at)
);

-- Optional scheduled maintenance; keep at least 24 hours of challenges for daily rate limits.
-- DELETE FROM auth_refresh_sessions WHERE expires_at < UTC_TIMESTAMP();
-- DELETE FROM auth_oauth_attempts WHERE expires_at < UTC_TIMESTAMP() - INTERVAL 1 DAY;
-- DELETE FROM auth_phone_challenges WHERE created_at < UTC_TIMESTAMP() - INTERVAL 2 DAY;
