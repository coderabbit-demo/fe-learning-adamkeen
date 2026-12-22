import { HttpError } from "./errors.js";

export const TITLE_MAX = 200;
export const TAG_MAX = 32;
export const TAGS_PER_TASK_MAX = 10;
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** Parses a route id param into a positive integer or throws a 400. */
export function parseId(value, name = "id") {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, `${name} must be a positive integer`);
  return n;
}

/** Validates and normalises a task title. */
export function parseTitle(value) {
  if (typeof value !== "string") throw new HttpError(400, "title required");
  const title = value.trim().replace(/\s+/g, " ");
  if (!title) throw new HttpError(400, "title required");
  if (title.length > TITLE_MAX) throw new HttpError(400, `title must be at most ${TITLE_MAX} characters`);
  return title;
}

/** Validates and normalises one tag: lowercase letters, digits and hyphens. */
export function parseTag(value) {
  if (typeof value !== "string") throw new HttpError(400, "tag required");
  const tag = value.trim().toLowerCase();
  if (!tag) throw new HttpError(400, "tag required");
  if (tag.length > TAG_MAX) throw new HttpError(400, `tag must be at most ${TAG_MAX} characters`);
  if (!TAG_PATTERN.test(tag)) throw new HttpError(400, "tag may only contain letters, digits and hyphens");
  return tag;
}

/** Validates a list of tags: normalised, de-duplicated and capped. */
export function parseTagList(values) {
  if (!Array.isArray(values)) throw new HttpError(400, "tags must be an array");
  const tags = [...new Set(values.map(parseTag))];
  if (tags.length > TAGS_PER_TASK_MAX) throw new HttpError(400, `at most ${TAGS_PER_TASK_MAX} tags per task`);
  return tags;
}

/** Validates the `done` flag on a task update: it must be a real boolean. */
export function parseDone(value) {
  if (typeof value !== "boolean") throw new HttpError(400, "done must be a boolean");
  return value;
}
