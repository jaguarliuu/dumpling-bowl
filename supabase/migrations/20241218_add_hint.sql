-- Add secret_code_hint column to dumplings table
ALTER TABLE dumplings 
ADD COLUMN secret_code_hint text;

-- Comment on column
COMMENT ON COLUMN dumplings.secret_code_hint IS 'Optional hint for the secret code (e.g. a riddle)';
