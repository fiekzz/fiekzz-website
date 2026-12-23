import { PrismaClient } from '@prisma/client/edge';
import { env } from '$env/dynamic/private';
import { withAccelerate } from '@prisma/extension-accelerate';

function createClient() {
	if (!env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set');
	}
	return new PrismaClient({ datasourceUrl: env.DATABASE_URL }).$extends(withAccelerate());
}

let client: ReturnType<typeof createClient> | undefined;

/** Lazily creates the Prisma client so importing this module never needs DATABASE_URL (e.g. during `vite build`). */
export function getPrisma() {
	return (client ??= createClient());
}

/** Accelerate cache settings for read queries. */
export const CACHE = { ttl: 60, swr: 300 } as const;
