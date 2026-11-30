import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Recipe } from '@shared/types'

// The type for creating a recipe (all fields except the server-generated id)
type CreateRecipePayload = Omit<Recipe, 'id'>

// The type for updating a recipe
type UpdateRecipePayload = {
  id: string
  data: CreateRecipePayload
}

type UpdateRecipesPayload = {
  ids: string[]
  data: Partial<CreateRecipePayload>
}

// A helper to invalidate the recipes query after any successful mutation. Tag counts follow the recipes.
const useInvalidateRecipesQuery = () => {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['recipes'] })
    queryClient.invalidateQueries({ queryKey: ['tags'] })
  }
}

export const useCreateRecipe = () =>
  useMutation({
    mutationFn: (payload: CreateRecipePayload | CreateRecipePayload[]) =>
      api<Recipe[]>('/api/recipes', {
        method: 'POST',
        json: Array.isArray(payload) ? payload : [payload],
      }),
    onSuccess: useInvalidateRecipesQuery(),
  })

export const useUpdateRecipe = () =>
  useMutation({
    mutationFn: ({ id, data }: UpdateRecipePayload) =>
      api<Recipe>(`/api/recipes/${id}`, { method: 'PUT', json: data }),
    onSuccess: useInvalidateRecipesQuery(),
  })

export const useUpdateRecipes = () =>
  useMutation({
    mutationFn: ({ ids, data }: UpdateRecipesPayload) =>
      api<Recipe[]>('/api/recipes', { method: 'PATCH', json: { ids, data } }),
    onSuccess: useInvalidateRecipesQuery(),
  })

export const useDeleteRecipe = () =>
  useMutation({
    mutationFn: (recipeId: string) =>
      api<{ message: string }>(`/api/recipes/${recipeId}`, { method: 'DELETE' }),
    onSuccess: useInvalidateRecipesQuery(),
  })

export const useDeleteRecipes = () =>
  useMutation({
    mutationFn: async (ids: string[]): Promise<string[]> => {
      await Promise.all(ids.map((id) => api(`/api/recipes/${id}`, { method: 'DELETE' })))
      return ids
    },
    onSuccess: useInvalidateRecipesQuery(),
  })

/**
 * Every recipe mutation at once, for pages and editors. Components rendered once per recipe should use the
 * single hooks instead, since each mutation subscribes to the mutation cache.
 */
export const useRecipeMutations = () => ({
  createRecipe: useCreateRecipe(),
  updateRecipe: useUpdateRecipe(),
  updateRecipes: useUpdateRecipes(),
  deleteRecipe: useDeleteRecipe(),
  deleteRecipes: useDeleteRecipes(),
})
