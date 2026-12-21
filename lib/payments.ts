import { backendRequest, isApiRecord } from "@/lib/client-api"

export type CheckoutSession = {
  sessionId: string
  url: string
}

export async function createCheckoutSession(): Promise<CheckoutSession> {
  const result = await backendRequest("payments/create-checkout-session", {
    method: "POST",
  })

  if (
    !isApiRecord(result) ||
    typeof result.sessionId !== "string" ||
    typeof result.url !== "string"
  ) {
    throw new Error("The checkout service returned an invalid response.")
  }

  let checkoutUrl: URL
  try {
    checkoutUrl = new URL(result.url)
  } catch {
    throw new Error("The checkout service returned an invalid URL.")
  }

  if (
    checkoutUrl.protocol !== "https:" ||
    checkoutUrl.hostname !== "checkout.stripe.com"
  ) {
    throw new Error("The checkout service returned an unexpected URL.")
  }

  return { sessionId: result.sessionId, url: checkoutUrl.href }
}

export async function verifyPaymentSession(sessionId: string): Promise<void> {
  const result = await backendRequest("payments/verify-session", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  })

  if (
    !isApiRecord(result) ||
    result.verified !== true ||
    result.plan !== "pro"
  ) {
    throw new Error("The payment could not be verified.")
  }
}
