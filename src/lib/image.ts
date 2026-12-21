/**
 * Profile-picture validation (FR-011 — "profile information").
 *
 * Pictures are hosted on ImgBB (OPEN-07 resolved): the file travels as
 * `FormData` to our own `/api/upload` route handler — which holds the API
 * key server-side — and the public URL it returns is stored on the user
 * record. This module stays browser-safe: it only checks what the user
 * picked before any network time is spent. The upload itself lives in
 * `@/services/upload.service`.
 */

export const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Cap for the upload (ImgBB allows more; 5 MB is plenty for an avatar). */
export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** Returns an error message when the file is unacceptable, otherwise `null`. */
export function validateProfileImage(file: File): string | null {
  if (!PROFILE_IMAGE_TYPES.includes(file.type as (typeof PROFILE_IMAGE_TYPES)[number])) {
    return "Please choose a JPEG, PNG or WebP image.";
  }
  if (file.size > PROFILE_IMAGE_MAX_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}
