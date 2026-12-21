const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export async function uploadImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.")
  }
  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error("Please choose an image smaller than 5 MB.")
  }

  const body = new FormData()
  body.append("image", file)

  let response: Response
  try {
    response = await fetch("/api/upload", {
      method: "POST",
      body,
      credentials: "same-origin",
    })
  } catch {
    throw new Error("Could not reach the image upload service. Try again.")
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error("The image upload service returned an invalid response.")
  }

  const message =
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
      ? payload.message
      : ""

  if (!response.ok) {
    throw new Error(message || `Image upload failed (HTTP ${response.status}).`)
  }

  const url =
    typeof payload === "object" &&
    payload !== null &&
    "url" in payload &&
    typeof payload.url === "string"
      ? payload.url
      : ""

  if (!url.startsWith("https://")) {
    throw new Error("The image upload service returned an invalid image URL.")
  }

  return url
}
