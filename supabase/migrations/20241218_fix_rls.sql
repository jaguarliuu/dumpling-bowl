-- Enable RLS
ALTER TABLE dumplings ENABLE ROW LEVEL SECURITY;

-- 1. Allow public read access to PUBLIC dumplings
CREATE POLICY "Public dumplings are viewable by everyone" 
ON dumplings FOR SELECT 
USING (delivery_type = 'public');

-- 2. Allow creating new dumplings (anyone can create)
CREATE POLICY "Anyone can create dumplings" 
ON dumplings FOR INSERT 
WITH CHECK (true);

-- 3. Allow searching for PRIVATE dumplings only if you know the secret_code_hash
-- Note: This is tricky in standard RLS because you can't easily say "allow if WHERE clause matches".
-- Instead, we can use a security definer function OR allow SELECT if the user is querying by specific ID or Hash.
-- A simpler approach for this MVP: Allow SELECT on private dumplings, but RLS will only return them if the query specifically filters by the correct hash? 
-- No, RLS filters rows BEFORE the query.
-- Correct approach: We need a policy that allows reading a private dumpling IF the current query *knows* the secret hash.
-- But since we are using anonymous access, we can't really "know" if the user knows the hash unless we pass it in a custom header or use a function.

-- ALTERNATIVE SIMPLE STRATEGY FOR MVP:
-- Allow reading ALL dumplings (since IDs are UUIDs and hard to guess, and Hash is hard to guess).
-- But this exposes private content if someone dumps the table.

-- BETTER STRATEGY:
-- Use a stored function (RPC) to fetch private dumplings securely.
-- OR: Add a policy that allows access if `secret_code_hash` is matched? 
-- Actually, for "Receive by Code", the most secure way is:
-- 1. `delivery_type = 'public'` -> Allow
-- 2. `delivery_type = 'private'` -> Deny by default (so `select *` won't show them)
-- 3. But how do we find them? 
-- We can use a Postgres Function `get_dumpling_by_code(code_hash)` marked as SECURITY DEFINER.

-- Let's try to update the policy to be more permissive for now to debug, 
-- or implement the RPC function which is cleaner.

-- Let's go with the RPC function approach as it's cleaner for "secrets".

CREATE OR REPLACE FUNCTION get_private_dumpling(p_code_hash text)
RETURNS SETOF dumplings
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT *
  FROM dumplings
  WHERE secret_code_hash = p_code_hash
  AND delivery_type = 'private'
  AND received_at IS NULL
  LIMIT 1;
$$;
