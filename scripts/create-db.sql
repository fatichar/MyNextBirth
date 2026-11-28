-- Run as a PostgreSQL superuser on the VPS.
-- Creates an isolated database/user for MyNextBirth only.
-- Adjust password before running.

CREATE USER mynextbirth WITH PASSWORD 'change_me_strong_password';
CREATE DATABASE mynextbirth OWNER mynextbirth;
GRANT ALL PRIVILEGES ON DATABASE mynextbirth TO mynextbirth;

-- On PostgreSQL 15+, also grant schema usage after connecting to mynextbirth:
-- \c mynextbirth
-- GRANT ALL ON SCHEMA public TO mynextbirth;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO mynextbirth;
