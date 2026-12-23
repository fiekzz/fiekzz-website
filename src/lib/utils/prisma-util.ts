import { PrismaPostgresAdapter } from '@prisma/adapter-ppg';
import { parse as parsePgArray } from 'postgres-array';
import { env } from '$env/dynamic/private';
import { PrismaClient } from '$lib/server/generated/prisma/client';

// adapter-ppg 7.10.1 has no parser for text[]/varchar[] and hands Prisma the raw
// "{a,b}" string, which crashes on String[] columns (Education.subjects).
const parseTextArray = (value: string | null) => (value === null ? null : parsePgArray(value));
const TEXT_ARRAY_PARSERS = [
	{ oid: 1009, parse: parseTextArray }, // text[]
	{ oid: 1015, parse: parseTextArray } // varchar[]
];

function createClient() {
	if (!env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set');
	}
	// `parsers` is read at runtime (merged ahead of the built-ins) but missing from
	// PrismaPostgresAdapterConfig's types, so pass it via a variable.
	const config = { connectionString: env.DATABASE_URL, parsers: TEXT_ARRAY_PARSERS };
	return new PrismaClient({ adapter: new PrismaPostgresAdapter(config) });
}

let client: PrismaClient | undefined;

/** Lazily creates the Prisma client so importing this module never needs DATABASE_URL (e.g. during `vite build`). */
export function getPrisma() {
	return (client ??= createClient());
}
