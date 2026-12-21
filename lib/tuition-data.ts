import type { Document } from "mongodb"
import { db } from "@/lib/auth"

interface TuitionDocument extends Document {
  _id: unknown
  title?: unknown
  subject?: unknown
  monthlyFee?: unknown
  classLevel?: unknown
  mode?: unknown
  location?: unknown
  daysPerWeek?: unknown
  description?: unknown
  bannerImage?: unknown
  approvalStatus?: unknown
  isActive?: unknown
  createdAt?: unknown
  tutorProfile?: { name?: unknown }[]
}

export interface TuitionDetails extends Record<string, unknown> {
  id: string
  title: string
  subject: string
  tutorName: string
  monthlyFee: number | string | null
  classLevel?: string
  mode?: string
  location?: string
  daysPerWeek?: string
  description?: string
  bannerImage?: string
  approvalStatus?: string
  isActive?: boolean
  createdAt?: string
}

function asText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback
}

function asFee(value: unknown) {
  return typeof value === "number" || typeof value === "string" ? value : null
}

function asDateString(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString()
  }
  return typeof value === "string" ? value : ""
}

export async function getTuitionDetailsByIds(ids: readonly unknown[]) {
  const tuitionIds = [
    ...new Set(ids.filter((id) => id != null).map((id) => String(id))),
  ]

  if (tuitionIds.length === 0) {
    return new Map<string, TuitionDetails>()
  }

  const tuitions = await db
    .collection("tuitions")
    .aggregate<TuitionDocument>([
      {
        $match: {
          $expr: {
            $in: [{ $toString: "$_id" }, tuitionIds],
          },
        },
      },
      {
        $lookup: {
          from: "user",
          let: { tutorId: { $toString: "$tutorId" } },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: [{ $toString: "$_id" }, "$$tutorId"],
                },
              },
            },
            { $project: { name: 1 } },
          ],
          as: "tutorProfile",
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          subject: 1,
          monthlyFee: 1,
          classLevel: 1,
          mode: 1,
          location: 1,
          daysPerWeek: 1,
          description: 1,
          bannerImage: 1,
          approvalStatus: 1,
          isActive: 1,
          createdAt: 1,
          tutorProfile: 1,
        },
      },
    ])
    .toArray()

  return new Map(
    tuitions.map((tuition) => {
      const id = String(tuition._id)
      const details: TuitionDetails = {
        id,
        title: asText(tuition.title, "Tuition no longer available"),
        subject: asText(tuition.subject, "—"),
        tutorName: asText(tuition.tutorProfile?.[0]?.name, "Tutor"),
        monthlyFee: asFee(tuition.monthlyFee),
        classLevel: asText(tuition.classLevel, "Not specified"),
        mode: asText(tuition.mode, "Not specified"),
        location: asText(tuition.location, "Not specified"),
        daysPerWeek: asText(tuition.daysPerWeek, "Not specified"),
        description: asText(tuition.description, ""),
        bannerImage: asText(tuition.bannerImage, ""),
        approvalStatus: asText(tuition.approvalStatus, "pending"),
        isActive: tuition.isActive !== false,
        createdAt: asDateString(tuition.createdAt),
      }

      return [id, details]
    })
  )
}
