CREATE DATABASE IF NOT EXISTS little_shelf;
USE little_shelf;
-- Little Shelf tables for TiDB Cloud (MySQL-compatible). Times are milliseconds since 1970.
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(254) NOT NULL,
  name VARCHAR(60) NOT NULL,
  who VARCHAR(12) NOT NULL,
  pass VARCHAR(255) NOT NULL,
  is_owner TINYINT NOT NULL DEFAULT 0,
  progress MEDIUMTEXT NOT NULL,
  created_at BIGINT NOT NULL,
  UNIQUE KEY users_email (email)
);
CREATE TABLE IF NOT EXISTS sessions (
  token CHAR(64) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  expires_at BIGINT NOT NULL,
  KEY sessions_user (user_id)
);
CREATE TABLE IF NOT EXISTS plans (
  user_id CHAR(36) NOT NULL,
  level INT NOT NULL,
  expires_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, level)
);
CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NULL,
  level INT NOT NULL,
  days INT NOT NULL,
  amount INT NOT NULL,
  reference VARCHAR(20) NOT NULL,
  live_reference VARCHAR(20) NULL,
  status VARCHAR(10) NOT NULL,
  created_at BIGINT NOT NULL,
  reviewed_at BIGINT NULL,
  UNIQUE KEY payments_reference (live_reference),
  KEY payments_status (status, created_at),
  KEY payments_user (user_id)
);
CREATE TABLE IF NOT EXISTS resets (
  user_id CHAR(36) PRIMARY KEY,
  code CHAR(64) NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  k VARCHAR(100) PRIMARY KEY,
  n INT NOT NULL,
  reset_at BIGINT NOT NULL
);
