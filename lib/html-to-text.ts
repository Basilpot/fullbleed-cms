// Plain-text preview of stored HTML. DOMParser documents are inert: no scripts,
// event handlers or image loads run, so this is safe on content from any member.
export function htmlToText(html: string) {
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "";
}
