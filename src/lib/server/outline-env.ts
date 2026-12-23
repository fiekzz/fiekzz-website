import { env } from '$env/dynamic/private';
import type { OutlineConfig } from './outline';

export const outlineConfig: OutlineConfig = {
	apiUrl: env.OUTLINE_API_URL ?? '',
	apiKey: env.OUTLINE_API_TOKEN ?? ''
};

/** Owner of the data this deployment serves. Empty string matches no rows. */
export const APP_USER_ID: string = env.USERID ?? '';
