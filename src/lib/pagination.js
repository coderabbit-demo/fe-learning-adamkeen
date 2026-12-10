export function parsePagination(query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  const offset = Math.max(parseInt(query.offset, 10) || 0, 0);
  return { limit, offset };
}

export function buildPageMeta(total, limit, offset) {
  const pages = Math.max(Math.ceil(total / limit), 1);
  const page = Math.floor(offset / limit) + 1;
  return { total, limit, offset, page, pages, hasMore: offset + limit < total };
}
