"use client"

import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { createCheckoutSession } from "@/lib/payments"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function SignUpPage() {
  return (
    <React.Suspense
      fallback={
        <main className="min-h-[calc(100svh-4rem)] animate-pulse bg-background" />
      }
    >
      <SignUpForm />
    </React.Suspense>
  )
}

function SignUpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialRole = searchParams.get("role") === "tutor" ? "tutor" : "student"
  const requiresProCheckout = searchParams.get("plan") === "pro"
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [role, setRole] = React.useState<"student" | "tutor">(initialRole)
  const [showPassword, setShowPassword] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [accountCreated, setAccountCreated] = React.useState(false)
  const [error, setError] = React.useState("")

  async function startProCheckout() {
    const checkout = await createCheckoutSession()
    window.location.assign(checkout.url)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (accountCreated) {
      setSubmitting(true)
      try {
        await startProCheckout()
      } catch (cause) {
        const message =
          cause instanceof Error
            ? `Your account was created, but checkout could not start: ${cause.message}`
            : "Your account was created, but checkout could not start."
        setError(message)
        toast.error(message)
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (!fullName.trim() || !email.trim() || !password) {
      const message = "Enter your name, email, and password."
      setError(message)
      toast.error(message)
      return
    }

    if (password.length < 6) {
      const message = "Password must be at least 6 characters."
      setError(message)
      toast.error(message)
      return
    }

    setSubmitting(true)
    let createdAccount = false

    try {
      const { error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        role,
      })

      if (error) {
        const message = error.message || "Could not create your account."
        setError(message)
        toast.error(message)
        return
      }

      setAccountCreated(true)
      createdAccount = true
      if (requiresProCheckout) {
        await startProCheckout()
        return
      }

      toast.success("Your account has been created.")
      router.push("/dashboard")
      router.refresh()
    } catch {
      const message = createdAccount
        ? "Your account was created, but checkout could not start. Retry or upgrade later from Pricing."
        : "Unable to create your account right now. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center px-4 py-8 sm:px-6">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-secondary/60 via-background to-accent/70" />

      <section className="w-full max-w-[440px] rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/10 sm:p-8">
        <Brand />

        <div className="mt-5 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Get started with MentorLagbe
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Set up a student or tutor account to find or share tuition
            opportunities.
          </p>
        </div>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
          <Field
            id="sign-up-name"
            label="Full Name"
            icon={<UserRound className="size-5" />}
            type="text"
            name="name"
            autoComplete="name"
            value={fullName}
            onChange={setFullName}
            placeholder="e.g. Tanvir Hasan"
            disabled={submitting || accountCreated}
          />

          <Field
            id="sign-up-email"
            label="Email Address"
            icon={<Mail className="size-5" />}
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            placeholder="name@example.com"
            disabled={submitting || accountCreated}
          />

          <div>
            <label
              htmlFor="sign-up-password"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Password <span className="font-normal">(min. 6 characters)</span>
            </label>
            <div className="relative">
              <LockKeyhole className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400" />
              <input
                id="sign-up-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                disabled={submitting || accountCreated}
                className="h-12 w-full rounded-xl border border-input bg-background pr-12 pl-12 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-foreground">
              I want to join as
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              <RoleOption
                value="student"
                label="Student / Learner"
                selected={role === "student"}
                onSelect={() => setRole("student")}
                disabled={submitting || accountCreated || requiresProCheckout}
              />
              <RoleOption
                value="tutor"
                label="Tutor / Mentor"
                selected={role === "tutor"}
                onSelect={() => setRole("tutor")}
                disabled={submitting || accountCreated || requiresProCheckout}
              />
            </div>
          </fieldset>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 w-full rounded-xl bg-primary text-base text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90"
          >
            {submitting
              ? requiresProCheckout
                ? "Opening Checkout..."
                : "Creating Account..."
              : accountCreated
                ? "Retry Checkout"
                : requiresProCheckout
                  ? "Create Account & Continue"
                  : "Create Account"}
            {!submitting && !accountCreated ? (
              <span aria-hidden className="ml-1 text-lg">
                →
              </span>
            ) : null}
          </Button>
        </form>

        <GoogleButton />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:text-primary/80"
          >
            Sign In
          </Link>
        </p>
      </section>
    </main>
  )
}

function Brand() {
  return (
    <Link
      href="/"
      aria-label="MentorLagbe home"
      className="mx-auto flex w-fit items-center gap-2.5"
    >
      <Image
        src="/logo-mark.png"
        alt=""
        width={121}
        height={109}
        priority
        className="brand-logo-mark h-10 w-auto"
      />
      <span className="text-xl font-bold tracking-tight sm:text-2xl">
        <span className="text-foreground">Mentor</span>
        <span className="text-primary">Lagbe</span>
      </span>
    </Link>
  )
}

function Field({
  id,
  label,
  icon,
  type,
  name,
  autoComplete,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  id: string
  label: string
  icon: React.ReactNode
  type: "text" | "email"
  name: string
  autoComplete: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  disabled: boolean
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-foreground"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400">
          {icon}
        </span>
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="h-12 w-full rounded-xl border border-input bg-background pr-4 pl-12 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
    </div>
  )
}

function RoleOption({
  value,
  label,
  selected,
  onSelect,
  disabled,
}: {
  value: "student" | "tutor"
  label: string
  selected: boolean
  onSelect: () => void
  disabled: boolean
}) {
  return (
    <label
      className={cn(
        "flex h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-sm transition-colors",
        selected
          ? "border-primary bg-accent text-foreground"
          : "border-border bg-background text-foreground/80 hover:border-primary/30",
        disabled && "cursor-not-allowed opacity-60"
      )}
    >
      <input
        type="radio"
        name="role"
        value={value}
        checked={selected}
        onChange={onSelect}
        disabled={disabled}
        className="size-4 accent-primary"
      />
      <span className="min-w-0 text-xs font-medium sm:text-sm">{label}</span>
    </label>
  )
}

function GoogleButton() {
  const [loading, setLoading] = React.useState(false)

  async function handleGoogleSignUp() {
    if (loading) return

    setLoading(true)
    try {
      const { data, error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      })

      if (error) {
        const message =
          error.message ||
          "Google sign-up could not be started. Please try again."
        toast.error(message)
        setLoading(false)
        return
      }

      if (data?.url) {
        window.location.assign(data.url)
        return
      }

      const message = "Google sign-up returned no redirect URL."
      toast.error(message)
      setLoading(false)
    } catch {
      const message = "Google sign-up could not be started. Please try again."
      toast.error(message)
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleGoogleSignUp()}
      disabled={loading}
      className="mt-5 flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/10 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <Loader2 aria-hidden className="size-5 animate-spin" />
      ) : (
        <GoogleIcon />
      )}
      {loading ? "Connecting to Google..." : "Sign up with Google"}
    </button>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none">
      <path
        d="M21.6 12.227c0-.709-.064-1.391-.182-2.045H12v3.868h5.382a4.6 4.6 0 0 1-1.996 3.018v2.509h3.232c1.891-1.741 2.982-4.306 2.982-7.35Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.039.955-3.386.955-2.618 0-4.836-1.768-5.627-4.145H3.032v2.591A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.373 13.878A6.018 6.018 0 0 1 6.05 12c0-.65.109-1.282.323-1.878V7.531H3.032A9.997 9.997 0 0 0 2 12c0 1.614.386 3.141 1.032 4.469l3.341-2.591Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.977c1.468 0 2.786.505 3.823 1.496l2.868-2.868C16.959 2.991 14.7 2 12 2a10 10 0 0 0-8.968 5.531l3.341 2.591C7.164 7.745 9.382 5.977 12 5.977Z"
        fill="#EA4335"
      />
    </svg>
  )
}
