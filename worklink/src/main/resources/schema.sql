-- SQL schema for a relational database like PostgreSQL or MySQL.
-- This file is not used by your current DynamoDB-based backend.
-- The schema for DynamoDB is defined by the ShortUrl.java model.

CREATE TABLE worklink (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            worklink TEXT NOT NULL UNIQUE,
                            url TEXT NOT NULL,
                            created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                            modified_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                            owner VARCHAR(255)
);

-- Create indexes for fields that are frequently queried, such as the shortlink and owner.
CREATE INDEX idx_worklink ON worklink (worklink);
CREATE INDEX idx_owner ON worklink (owner);

INSERT INTO worklink (worklink, url, created_date, modified_date, owner) VALUES
('pbu_oncall', 'https://docs.google.com/document/d/12345', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'mdrasedul.hauque'),
('pbu_scrum', 'https://wiki.workday.com/wiki/main', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'mdrasedul.hauque'),
('pbu_flex', 'https://app.slack.com/client/T12345/C67890', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'mdrasedul.hauque'),
('pbu_cm', 'https://jira.atlassian.com/browse/PROJ-1234', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'mdrasedul.hauque');