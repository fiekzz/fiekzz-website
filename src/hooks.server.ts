import type { HandleServerError } from '@sveltejs/kit';

export const handleError: HandleServerError = ({ error, event, status, message }) => {
	console.error(`[error] ${status} ${event.request.method} ${event.url.pathname} (route: ${event.route.id ?? 'none'})`, error);
	return { message: status >= 500 ? 'Something went wrong' : message };
};
