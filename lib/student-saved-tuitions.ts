import type { TuitionDetails } from "@/lib/tuition-data"

export interface SavedTuition {
  id: string
  savedAt: string | null
  tuition: TuitionDetails
}
