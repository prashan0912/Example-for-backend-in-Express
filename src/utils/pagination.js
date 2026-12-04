const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * Parses a positive integer query parameter or falls back to a default value.
 * @param {unknown} rawValue
 * @param {number} defaultValue
 * @param {string} fieldName
 * @returns {number}
 */
function parsePositiveInt(rawValue, defaultValue, fieldName) {
  if (rawValue === undefined || rawValue === "") {
    return defaultValue;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw {
      reason: `${fieldName} must be a positive integer`,
      statusCode: 400,
    };
  }

  return parsed;
}

/**
 * Extracts and validates pagination parameters from a request query object.
 * @param {Record<string, unknown>} [query]
 * @param {{ defaultPage?: number, defaultLimit?: number, maxLimit?: number }} [options]
 * @returns {{ page: number, limit: number, skip: number }}
 */
function parsePaginationParams(
  query = {},
  {
    defaultPage = DEFAULT_PAGE,
    defaultLimit = DEFAULT_LIMIT,
    maxLimit = MAX_LIMIT,
  } = {},
) {
  const page = parsePositiveInt(query.page, defaultPage, "page");
  const requestedLimit = parsePositiveInt(query.limit, defaultLimit, "limit");
  const limit = Math.min(requestedLimit, maxLimit);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

/**
 * Builds pagination metadata from total item count and active page bounds.
 * @param {{ totalItems: number, page: number, limit: number }} params
 */
function buildPaginationMeta({ totalItems, page, limit }) {
  const totalPages = Math.ceil(totalItems / limit) || 0;

  return {
    totalItems,
    totalPages,
    currentPage: page,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: totalPages > 0 && page > 1,
  };
}

module.exports = {
  parsePaginationParams,
  buildPaginationMeta,
};
