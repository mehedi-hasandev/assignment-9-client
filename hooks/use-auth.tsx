"use client"

import * as React from "react"
import { authClient } from "@/lib/auth-client"

export type UserRole = "student" | "tutor" | "admin"
export type UserPlan = "free" | "pro"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  phoneNumber: string
  bio: string
  plan: UserPlan
}

export function normalizeRole(value: unknown): UserRole {
  if (value === "tutor" || value === "admin" || value === "student") {
    return value
  }
  return "student"
}

export interface AuthValue {
  user: AuthUser | null
  loading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession()

  const refresh = React.useCallback(
    () => refetch({ query: { disableCookieCache: true } }),
    [refetch]
  )

  const user = React.useMemo<AuthUser | null>(() => {
    if (!data?.user) return null
    const sessionUser = data.user as {
      id: string
      name: string
      email: string
      image?: string | null
      role?: unknown
      phoneNumber?: string | null
      bio?: string | null
      plan?: unknown
    }
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      role: normalizeRole(sessionUser.role),
      image: sessionUser.image ?? null,
      phoneNumber: sessionUser.phoneNumber ?? "",
      bio: sessionUser.bio ?? "",
      plan: sessionUser.plan === "pro" ? "pro" : "free",
    }
  }, [data])

  const signOut = React.useCallback(async () => {
    await authClient.signOut()
  }, [])

  const value = React.useMemo(
    () => ({ user, loading: isPending, refresh, signOut }),
    [user, isPending, refresh, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>")
  }
  return ctx
}
