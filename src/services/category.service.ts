import { api } from "@/lib/api-client";
import type { Category } from "@/types/package";

export async function listCategories(signal?: AbortSignal): Promise<Category[]> {
  const res = await api.get<
    { items?: Category[]; data?: Category[] } | Category[]
  >("/categories", { signal });
  return Array.isArray(res) ? res : (res?.items ?? res?.data ?? []);
}
