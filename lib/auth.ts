import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set in the environment")
}

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient
}

const client = globalForMongo.mongoClient ?? new MongoClient(MONGODB_URI)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client
}

export const db = client.db(process.env.MONGODB_DB_NAME ?? "mentordb")

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET ??
        process.env.GOOGLE_CLIENT_SECRE ??
        "",
    },
  },
  user: {
    additionalFields: {
      // Persisted on the Better Auth user document in MongoDB.
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: true,
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      plan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({ email: user.email }),
      },
    }),
  ],
})
