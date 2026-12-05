-- Migration 003: add scope column to settings for permission distinction.
-- Existing library-rule settings default to 'library_rule' scope (editable by admin and manager).
-- Future system-wide settings can use 'system' scope (admin-only write).

ALTER TABLE settings ADD COLUMN scope TEXT NOT NULL DEFAULT 'library_rule';
