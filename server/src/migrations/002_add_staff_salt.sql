-- Migration 002: add salt column to staff for salted password hashes.
-- Existing databases created by migration 001 need this column added.

ALTER TABLE staff ADD COLUMN salt TEXT NOT NULL DEFAULT '';
