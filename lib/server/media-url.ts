// Media stored by URL rather than uploaded. The key carries the workspace id
// because `media.object_key` is UNIQUE across all workspaces, and two of them may
// reference the same image. Older rows are plain `external:<url>`.
const EXTERNAL = /^external:(?:[0-9a-f-]{36}:)?(https?:\/\/[\s\S]*)$/i;

export function externalKey(workspaceId: string, url: string) {
  return `external:${workspaceId}:${url}`;
}

export function externalUrl(objectKey: string) {
  return objectKey.match(EXTERNAL)?.[1] ?? null;
}
