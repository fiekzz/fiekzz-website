import { PrismaPostgresAdapter } from '@prisma/adapter-ppg';
import { env } from '$env/dynamic/private';
import { PrismaClient } from '$lib/server/generated/prisma/client';

function createClient() {
	if (!env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set');
	}
	return new PrismaClient({
		adapter: new PrismaPostgresAdapter({ connectionString: env.DATABASE_URL })
	});
}

let client: PrismaClient | undefined;

/** Lazily creates the Prisma client so importing this module never needs DATABASE_URL (e.g. during `vite build`). */
export function getPrisma() {
	return (client ??= createClient());
}
