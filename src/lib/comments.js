export const MAX_COMMENT_LENGTH = 2000;

export function validateCommentBody(body) {
  if (typeof body !== "string" || !body.trim()) return "body required";
  if (body.length > MAX_COMMENT_LENGTH) return "body too long";
  return null;
}
