/**
 * Profile-picture handling for registration (FR-011 — "profile information").
 *
 * There is no image host yet (OPEN-07), so the chosen picture is validated and
 * downscaled **in the browser** to a small JPEG data URL that travels with the
 * sign-up payload (`image` on the Better Auth user). Swap this module for an
 * upload API when OPEN-07 is resolved — callers only see `validate` + `resize`.
 */

export const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Cap for the original upload before downscaling (keeps big camera files out). */
export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
/** Longest edge of the stored avatar, in pixels. */
const TARGET_SIZE = 256;
const OUTPUT_QUALITY = 0.85;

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

/**
 * Downscale to a square-ish 256px JPEG data URL (usually 10–30 KB).
 * Throws when the file cannot be decoded — callers surface the message.
 */
export async function resizeProfileImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, TARGET_SIZE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not supported in this browser.");
    context.drawImage(bitmap, 0, 0, width, height);

    return canvas.toDataURL("image/jpeg", OUTPUT_QUALITY);
  } finally {
    bitmap.close();
  }
}
