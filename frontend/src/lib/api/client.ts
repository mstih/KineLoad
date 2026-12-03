import { PUBLIC_API_URL } from '$app/env/public';

export class APIError extends Error {
    readonly status: number;
    readonly details: Record<string, string>;

    constructor(status: number, message: string, details: Record<string, string> = {}) {
        super(message);
        this.name = 'APIError';
        this.status = status;
        this.details = details;
    }
}

// Fetch wrapper that includes all headers it should
// expects to get type T
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${PUBLIC_API_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...options.headers }
    });

    // try to parse body
    const body = await res.json().catch(() => null);

    // If there is an error create one APIERror
    if (!res.ok) {
        throw new APIError(res.status, body?.error ?? 'Request failed', body?.details ?? {})
    }

    // Return the expected type T.
    return body as T;
}