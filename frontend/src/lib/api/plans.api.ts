import { api } from "./client";

// Match the returned shape from /api/plans
export interface Plan {
    id: number;
    name: string;
    start_date: string;
    weeks: number;
    created_at: string;
}

export function listPlans() {
    return api<{ plans: Plan[] }>('/plans');
}