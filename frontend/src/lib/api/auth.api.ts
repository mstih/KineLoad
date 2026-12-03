import { api } from './client';

// User, logininput and registerinput interfaces
export interface User {
    id: number;
    name: string;
    email: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

// Run this function to login over API
export function login(input: LoginInput) {
    return api<{ user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(input)
    })
}

// Run this function to register over API
export function register(input: RegisterInput) {
    return api<{ user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(input)
    })
}

// Run this function to get logged in user details
export function me() {
    return api<{ user: User }>('/auth/me');
}

// Run this function to log user out
export function logout() {
    return api<{ ok: boolean }>('/auth/logout', { method: 'POST' })
}