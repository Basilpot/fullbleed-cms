-- Tag lists count posts per tag and tag deletes cascade by tag_id, but the primary
-- key only covers (content_id, tag_id).
CREATE INDEX IF NOT EXISTS content_tags_tag_idx ON content_tags(tag_id);
CREATE INDEX IF NOT EXISTS api_keys_workspace_idx ON api_keys(workspace_id, created_at DESC);
-- Dashboard lists: one workspace and kind, newest first.
CREATE INDEX IF NOT EXISTS content_workspace_kind_created_idx ON content(workspace_id, kind, created_at DESC);

-- Exact duplicates of indexes SQLite already keeps for UNIQUE constraints; they
-- only slowed writes.
DROP INDEX IF EXISTS sessions_token_hash_idx;
DROP INDEX IF EXISTS redirects_workspace_source_idx;
