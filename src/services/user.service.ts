import { api } from "@/lib/api-client";

export interface UpdateProfilePayload {
  name?: string;
  image?: string | null;
  phone?: string;
  address?: string;
}

export interface UserProfileRecord {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone?: string;
  address?: string;
  role: string;
  status: string;
}

export function getProfile(signal?: AbortSignal): Promise<UserProfileRecord> {
  return api.get<UserProfileRecord>("/users/me", { auth: true, signal });
}

export function updateProfile(
  payload: UpdateProfilePayload,
): Promise<UserProfileRecord> {
  return api.patch<UserProfileRecord>("/users/me", payload, { auth: true });
}
