import { serverEnv } from "@/lib/env.server";
import { validateProfileImage } from "@/lib/image";



/** ImgBB's upload endpoint (POST, multipart form). */
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";
/** Give up rather than hanging the file picker forever. */
const UPLOAD_TIMEOUT_MS = 30_000;

/** Shape of a successful ImgBB response (only the fields we read). */
interface ImgBBSuccess {
  success: true;
  data?: { url?: string; display_url?: string };
}

/** Shape of a failed ImgBB response (only the fields we read). */
interface ImgBBFailure {
  success?: false;
  error?: { message?: string };
}

type ImgBBResponse = ImgBBSuccess | ImgBBFailure;

/** Every failure leaves this route as typed JSON the service can map. */
function fail(code: string, message: string, status: number): Response {
  return Response.json({ code, message }, { status });
}

export async function POST(request: Request): Promise<Response> {
  if (!serverEnv.imgbbApiKey) {
    return fail(
      "UPLOAD_NOT_CONFIGURED",
      "Picture uploads are not configured on the server yet (IMGBB_API_KEY is missing).",
      503,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail(
      "INVALID_REQUEST",
      'Expected multipart form data with a "file" part.',
      400,
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return fail("FILE_REQUIRED", "Please choose an image file to upload.", 400);
  }

  const problem = validateProfileImage(file);
  if (problem) return fail("INVALID_IMAGE", problem, 400);

  // A fresh FormData keeps the key out of anything the caller sent and
  // preserves the original file name ImgBB uses for the upload record.
  const outbound = new FormData();
  outbound.append("key", serverEnv.imgbbApiKey);
  outbound.append("image", file);

  let upstream: Response;
  try {
    upstream = await fetch(IMGBB_UPLOAD_URL, {
      method: "POST",
      body: outbound,
      signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
    });
  } catch (error) {
    console.error("[upload] ImgBB unreachable:", error);
    return fail(
      "UPLOAD_UNREACHABLE",
      "Couldn't reach the image host. Please try again.",
      502,
    );
  }

  const payload = (await upstream.json().catch(() => null)) as ImgBBResponse | null;
  const url =
    payload && payload.success === true
      ? (payload.data?.url ?? payload.data?.display_url)
      : undefined;

  if (!upstream.ok || !url) {
    const detail =
      payload && payload.success === false ? (payload.error?.message ?? "") : "";
    // A rejected key is a server configuration problem, not the user's fault.
    if (/api key/i.test(detail)) {
      console.error("[upload] ImgBB rejected IMGBB_API_KEY:", detail);
      return fail(
        "UPLOAD_NOT_CONFIGURED",
        "Picture uploads are misconfigured on the server.",
        503,
      );
    }
    console.error(`[upload] ImgBB rejected the file (HTTP ${upstream.status}):`, detail);
    return fail(
      "IMGBB_REJECTED",
      "The image host couldn't accept this picture. Please try a different image.",
      502,
    );
  }

  return Response.json({ url });
}
