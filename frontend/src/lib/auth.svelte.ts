// Guard for the protected pages

import { me } from '#lib/api/auth.api';
import type { User } from '#lib/api/auth.api';

let currentUser = $state<User | null>(null);

export const auth = {
    get user() {
        return currentUser;
    },
    async load() {
        const { user } = await me();
        currentUser = user;
        return user;
    },
    clear() {
        currentUser = null;
    }
}