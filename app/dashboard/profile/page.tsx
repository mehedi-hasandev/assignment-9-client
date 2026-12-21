"use client"

import { Avatar } from "@base-ui/react/avatar"
import {
  Check,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { useAuth, type AuthUser } from "@/hooks/use-auth"
import { authClient } from "@/lib/auth-client"
import { uploadImage } from "@/lib/image-upload"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  )
}

export default function DashboardProfilePage() {
  const { user, loading } = useAuth()

  if (loading || !user) {
    return (
      <div
        className="mx-auto h-[620px] w-full max-w-3xl animate-pulse rounded-3xl bg-muted"
        aria-hidden
      />
    )
  }

  return <ProfileForm key={user.id} user={user} />
}

function ProfileForm({ user }: { user: AuthUser }) {
  const { refresh } = useAuth()
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [name, setName] = React.useState(user.name)
  const [phoneNumber, setPhoneNumber] = React.useState(user.phoneNumber)
  const [bio, setBio] = React.useState(user.bio)
  const [pendingAvatar, setPendingAvatar] = React.useState<string | null>(null)
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null)
  const [processingAvatar, setProcessingAvatar] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [message, setMessage] = React.useState("")
  const avatarSrc = avatarPreview ?? pendingAvatar ?? user.image

  React.useEffect(
    () => () => {
      if (avatarPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview)
      }
    },
    [avatarPreview]
  )

  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      const message = "Choose a PNG, JPG, or WebP image."
      setError(message)
      toast.error(message)
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const message = "Choose an image smaller than 5 MB."
      setError(message)
      toast.error(message)
      return
    }

    setError("")
    setMessage("")
    setProcessingAvatar(true)
    setAvatarPreview(URL.createObjectURL(file))

    try {
      const imageUrl = await uploadImage(file)
      setPendingAvatar(imageUrl)
      toast.success("Profile photo uploaded.")
    } catch (cause) {
      const message =
        cause instanceof TypeError
          ? "Could not reach ImgBB. Check your internet connection and try again."
          : cause instanceof Error
            ? cause.message
            : "Could not upload this image. Please try again."
      setAvatarPreview(null)
      setError(message)
      toast.error(message)
    } finally {
      setProcessingAvatar(false)
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setMessage("")

    if (!name.trim()) {
      const message = "Full name is required."
      setError(message)
      toast.error(message)
      return
    }

    setSaving(true)
    try {
      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        bio: bio.trim(),
        ...(pendingAvatar ? { image: pendingAvatar } : {}),
      })

      if (updateError) {
        const message = updateError.message || "Could not update your profile."
        setError(message)
        toast.error(message)
        return
      }

      setPendingAvatar(null)
      setAvatarPreview(null)
      await refresh()
      setMessage("Your profile has been updated.")
      toast.success("Your profile has been updated.")
    } catch {
      setError("Unable to update your profile right now. Please try again.")
      toast.error("Unable to update your profile right now. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-5">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Your profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Keep your name, contact details, and academic background current for
          the students or tutors you connect with.
        </p>
      </div>

      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-4 border-b border-border pb-5">
          <Avatar.Root className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-2xl font-medium text-primary-foreground ring-4 ring-accent">
            {avatarSrc ? (
              <Avatar.Image
                src={avatarSrc}
                alt={`${user.name}'s profile`}
                className="size-full object-cover"
              />
            ) : null}
            <Avatar.Fallback>{getInitials(name || user.name)}</Avatar.Fallback>
          </Avatar.Root>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">
              Profile Photo
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Upload a clear portrait to build trust with students and
              guardians. Supports PNG, JPG, or WebP.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="sr-only"
              aria-label="Choose a new profile photo"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={processingAvatar || saving}
              className="mt-2 h-8 rounded-lg border-border text-xs"
            >
              {processingAvatar ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              {processingAvatar ? "Processing..." : "Upload New Avatar"}
            </Button>
          </div>
        </div>

        <div className="my-5 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-muted/50 p-3 sm:px-4 sm:py-3">
          <div>
            <p className="text-xs text-muted-foreground">Account role</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[11px] font-medium text-accent-foreground ring-1 ring-primary/15 ring-inset">
              <UserRound className="size-3" />
              <span className="capitalize">{user.role}</span>
            </span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Subscription plan</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-card px-2 py-1 text-[11px] font-medium text-foreground ring-1 ring-border ring-inset">
              <ShieldCheck className="size-3" />
              {user.plan.toUpperCase()} Plan
            </span>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSave}>
          <ProfileField
            id="profile-full-name"
            label="Full Name"
            icon={<UserRound className="size-4" />}
            value={name}
            onChange={setName}
            disabled={saving}
            required
          />

          <ProfileField
            id="profile-email"
            label="Email Address"
            icon={<Mail className="size-4" />}
            value={user.email}
            disabled
            hint="Non-editable"
          />

          <ProfileField
            id="profile-phone"
            label="Phone Number"
            icon={<Phone className="size-4" />}
            type="tel"
            autoComplete="tel"
            value={phoneNumber}
            onChange={setPhoneNumber}
            disabled={saving}
            placeholder="+880-1700-000004"
          />

          <div>
            <label
              htmlFor="profile-bio"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Bio / Academic Background
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              disabled={saving}
              placeholder="Share the subjects, levels, or learning goals that matter to your profile..."
              className="w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm text-foreground transition outline-none focus:border-ring focus:ring-4 focus:ring-ring/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
          {message ? (
            <p
              role="status"
              className="flex items-center gap-2 text-sm text-primary"
            >
              <Check className="size-4" />
              {message}
            </p>
          ) : null}

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={saving || processingAvatar}
              className={cn(
                "h-10 rounded-xl bg-primary px-4 text-primary-foreground shadow-sm hover:bg-primary/90",
                "focus-visible:ring-4 focus-visible:ring-ring/20"
              )}
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function ProfileField({
  id,
  label,
  icon,
  value,
  onChange,
  disabled,
  required = false,
  hint,
  type = "text",
  autoComplete,
  placeholder,
}: {
  id: string
  label: string
  icon: React.ReactNode
  value: string
  onChange?: (value: string) => void
  disabled?: boolean
  required?: boolean
  hint?: string
  type?: string
  autoComplete?: string
  placeholder?: string
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 flex items-center gap-1 text-sm font-medium text-foreground"
      >
        {label}
        {required ? <span className="text-rose-500">*</span> : null}
        {hint ? (
          <span className="text-xs font-normal text-slate-400">({hint})</span>
        ) : null}
      </label>
      <div className="relative">
        <span
          className={cn(
            "absolute top-1/2 left-3.5 -translate-y-1/2",
            disabled ? "text-slate-400" : "text-slate-400"
          )}
        >
          {icon}
        </span>
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={
            onChange ? (event) => onChange(event.target.value) : undefined
          }
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          className={cn(
            "h-11 w-full rounded-xl border border-input py-2 pr-3.5 pl-10 text-sm text-foreground transition outline-none focus:border-ring focus:ring-4 focus:ring-ring/10",
            disabled
              ? "cursor-not-allowed bg-muted text-muted-foreground"
              : "bg-background"
          )}
        />
      </div>
    </div>
  )
}
