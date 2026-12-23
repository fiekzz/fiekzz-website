/**
 * Cache headers for public pages. Set only after the page's DB reads succeed,
 * so error responses are never cached. Prisma Postgres has no query cache, so
 * this is the only caching layer.
 */
export const PUBLIC_CACHE_HEADERS = {
	'cache-control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
};
