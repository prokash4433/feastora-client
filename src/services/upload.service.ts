import { validateProfileImage } from "@/lib/image";

/**
 * Picture upload service (FR-011, FR-015).
 *
 * Posts the picked file as `FormData` to our `/api/upload` route handler —
 * which holds the ImgBB API key server-side — and resolves with the public
 * URL that gets stored on the user record, so the navbar and every dashboard
 * render the same photo. Every failure surfaces as a typed
 * `ImageUploadError` with a message that is safe and meaningful to show to
 * the user.
 */

/** Thrown for validation, configuration, rejection and transport failures. */
export class ImageUploadError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "ImageUploadError";
    this.code = code;
  }
}

/** User-facing copy for the failure codes `/api/upload` can return (FR-015). */
const ERROR_MESSAGES: Record<string, string> = {
  UPLOAD_NOT_CONFIGURED:
    "Picture uploads aren't set up on the server yet. Remove the picture or try again later.",
  INVALID_REQUEST: "That picture couldn't be uploaded. Please try again.",
  FILE_REQUIRED: "Please choose an image file to upload.",
  INVALID_IMAGE: "Please choose a JPEG, PNG or WebP image that's 5 MB or smaller.",
  IMGBB_REJECTED:
    "The image host couldn't accept this picture. Please try a different image.",
  UPLOAD_UNREACHABLE:
    "Couldn't reach the image host. Check your connection and try again.",
};

const NETWORK_MESSAGE = "Couldn't reach the upload service. Please try again.";
const FALLBACK_MESSAGE = "That picture couldn't be uploaded. Please try again.";

/**
 * Uploads one profile picture and resolves with its public URL.
 *
 * The file is validated locally first so a bad choice never costs a
 * round-trip; the route handler validates again before hitting ImgBB.
 *
 * @throws {ImageUploadError} with a user-facing message on any failure.
 */
export async function uploadProfileImage(file: File): Promise<string> {
  const problem = validateProfileImage(file);
  if (problem) throw new ImageUploadError(problem, "INVALID_IMAGE");

  const body = new FormData();
  body.append("file", file);

  let response: Response;
  try {
    response = await fetch("/api/upload", { method: "POST", body });
  } catch {
    throw new ImageUploadError(NETWORK_MESSAGE, "NETWORK_ERROR");
  }

  const payload = (await response.json().catch(() => null)) as {
    url?: unknown;
    code?: unknown;
    message?: unknown;
  } | null;

  if (response.ok && typeof payload?.url === "string" && payload.url) {
    return payload.url;
  }

  const code = typeof payload?.code === "string" ? payload.code : undefined;
  const serverMessage =
    typeof payload?.message === "string" ? payload.message : undefined;
  throw new ImageUploadError(
    (code && ERROR_MESSAGES[code]) || serverMessage || FALLBACK_MESSAGE,
    code,
  );
}
