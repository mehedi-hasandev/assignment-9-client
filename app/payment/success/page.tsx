import PaymentSuccess from "@/components/payment-success"

type PaymentSuccessPageProps = {
  searchParams: Promise<{
    session_id?: string | string[]
    sessionId?: string | string[]
  }>
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const params = await searchParams
  const sessionId = params.session_id ?? params.sessionId
  return (
    <PaymentSuccess
      sessionId={typeof sessionId === "string" ? sessionId : ""}
    />
  )
}
