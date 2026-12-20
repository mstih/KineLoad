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

// Create plan
export interface CreatePlanInput {
    name: string;
    startDate: string;
    weeks: number;
}

export function createPlan(input: CreatePlanInput) {
    return api<{ plan: Plan }>('/plans', {
        method: 'POST',
        body: JSON.stringify(input)
    })
}

// get one plan by id
export function getPlan(id: number) {
    return api<{ plan: Plan, weeks: any[] }>(`/plans/${id}`);
}

export function deletePlan(id: number) {
    return api<{ deletedId: number }>(`/plans/${id}`, {
        method: 'DELETE'
    });
}