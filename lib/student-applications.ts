export interface StudentApplication {
  id: string
  tuitionId: string | null
  tuition: {
    title: string
    subject: string
    tutor: {
      name: string
      email: string | null
    }
    monthlyFee: number | string | null
  }
  appliedAt: string | null
  status: string
}
