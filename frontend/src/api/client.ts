import type { components } from './schema.d'

export type Recipe = components['schemas']['RecipeRead']
export type RecipeCreate = components['schemas']['RecipeCreate']
export type RecipeUpdate = components['schemas']['RecipeUpdate']
export type RecipeIngredientCreate = components['schemas']['RecipeIngredientCreate']
export type Ingredient = components['schemas']['IngredientRead']
export type IngredientCreate = components['schemas']['IngredientCreate']
export type User = components['schemas']['UserRead']
export type UserCreate = components['schemas']['UserCreate']
export type MealPlan = components['schemas']['MealPlanRead']
export type MealPlanCreate = components['schemas']['MealPlanCreate']
export type MealPlanUpdate = components['schemas']['MealPlanUpdate']
export type MealPlanEntry = components['schemas']['MealPlanEntryRead']
export type MealPlanEntryCreate = components['schemas']['MealPlanEntryCreate']
export type MealPlanEntryUpdate = components['schemas']['MealPlanEntryUpdate']
export type ShoppingListItem = components['schemas']['ShoppingListItem']
export type PasswordResetRequest = components['schemas']['PasswordResetRequest']
export type PasswordResetConfirm = components['schemas']['PasswordResetConfirm']

const BASE = ''

export class ApiError extends Error {
  status: number

  constructor(status: number, statusText: string) {
    super(`${status} ${statusText}`)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new ApiError(res.status, res.statusText)
  return res.json() as Promise<T>
}

async function uploadFile<T>(path: string, file: File): Promise<T> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
  if (!res.ok) throw new ApiError(res.status, res.statusText)
  return res.json() as Promise<T>
}

export const api = {
  auth: {
    login: (body: UserCreate) =>
      request<User>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body: UserCreate) =>
      request<User>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => request<void>('/auth/logout', { method: 'POST' }),
    forgotPassword: (body: PasswordResetRequest) =>
      request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
    resetPassword: (body: PasswordResetConfirm) =>
      request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  },
  recipes: {
    list: () => request<Recipe[]>('/recipes'),
    get: (id: number) => request<Recipe>(`/recipes/${id}`),
    create: (body: RecipeCreate) =>
      request<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: RecipeUpdate) =>
      request<Recipe>(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => request<void>(`/recipes/${id}`, { method: 'DELETE' }),
  },
  ingredients: {
    list: () => request<Ingredient[]>('/ingredients'),
    create: (body: IngredientCreate) =>
      request<Ingredient>('/ingredients', { method: 'POST', body: JSON.stringify(body) }),
  },
  uploads: {
    image: (file: File) => uploadFile<{ image_url: string }>('/uploads/images', file),
  },
  mealPlans: {
    list: () => request<MealPlan[]>('/meal-plans'),
    get: (id: number) => request<MealPlan>(`/meal-plans/${id}`),
    create: (body: MealPlanCreate) =>
      request<MealPlan>('/meal-plans', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: MealPlanUpdate) =>
      request<MealPlan>(`/meal-plans/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => request<void>(`/meal-plans/${id}`, { method: 'DELETE' }),
    shoppingList: (id: number) =>
      request<ShoppingListItem[]>(`/meal-plans/${id}/shopping-list`),
    entries: {
      create: (planId: number, body: MealPlanEntryCreate) =>
        request<MealPlanEntry>(`/meal-plans/${planId}/entries`, { method: 'POST', body: JSON.stringify(body) }),
      update: (entryId: number, body: MealPlanEntryUpdate) =>
        request<MealPlanEntry>(`/meal-plans/entries/${entryId}`, { method: 'PUT', body: JSON.stringify(body) }),
      delete: (entryId: number) =>
        request<void>(`/meal-plans/entries/${entryId}`, { method: 'DELETE' }),
    },
  },
}
