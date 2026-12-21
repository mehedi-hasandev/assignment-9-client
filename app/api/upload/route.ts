import { auth } from "@/lib/auth"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

function getProviderError(payload: unknown) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "object" &&
    payload.error !== null &&
    "message" in payload.error &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message
  }
  return ""
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin")
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json(
      { message: "Invalid request origin." },
      { status: 403 }
    )
  }

  const contentLength = Number(request.headers.get("content-length"))
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_IMAGE_SIZE + 64 * 1024
  ) {
    return Response.json(
      { message: "Choose an image smaller than 5 MB." },
      { status: 413 }
    )
  }

  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return Response.json(
      { message: "Sign in to upload an image." },
      { status: 401 }
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json(
      { message: "Send the image as multipart form data." },
      { status: 400 }
    )
  }

  const image = formData.get("image")
  if (!(image instanceof File)) {
    return Response.json(
      { message: "An image file is required." },
      { status: 400 }
    )
  }
  if (!image.type.startsWith("image/")) {
    return Response.json(
      { message: "Choose a valid image file." },
      { status: 400 }
    )
  }
  if (image.size === 0 || image.size > MAX_IMAGE_SIZE) {
    return Response.json(
      { message: "Choose an image smaller than 5 MB." },
      { status: 400 }
    )
  }

  const apiKey = process.env.IMGBB_API_KEY?.trim()
  if (!apiKey) {
    return Response.json(
      { message: "Image upload is not configured on the server." },
      { status: 503 }
    )
  }

  const uploadData = new FormData()
  uploadData.append("image", image, image.name)

  let response: Response
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body: uploadData, cache: "no-store" }
    )
  } catch {
    return Response.json(
      { message: "Could not connect to ImgBB. Please try again." },
      { status: 502 }
    )
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    return Response.json(
      { message: "ImgBB returned an invalid response." },
      { status: 502 }
    )
  }

  const data =
    typeof payload === "object" &&
    payload !== null &&
    "data" in payload &&
    typeof payload.data === "object" &&
    payload.data !== null
      ? payload.data
      : null
  const url =
    data && "url" in data && typeof data.url === "string" ? data.url : ""

  if (!response.ok || !url.startsWith("https://")) {
    const message =
      getProviderError(payload) ||
      `ImgBB could not upload the image (HTTP ${response.status}).`
    return Response.json(
      { message: `ImgBB upload failed: ${message}` },
      { status: response.ok ? 502 : response.status }
    )
  }

  return Response.json({ url })
}
