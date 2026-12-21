# MentorLagbe

MentorLagbe is a tuition marketplace connecting students and guardians with
tutors across Bangladesh. The Next.js client provides public tuition discovery,
Better Auth sign-in, and student, tutor, and administrator dashboards. The
Express API and MongoDB database are maintained in the companion server
repository.

## Deployment URLs

- **Live Client URL:** `TBD - set after deployment`
- **Live API URL:** `TBD - set after deployment`

Do not submit placeholder example domains as live links. Replace both values
after the client and server are deployed.

## Local development

Install dependencies with `npm install`, configure `.env.local`, then start
the client with `npm run dev`.

```env
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
IMGBB_API_KEY=your_imgbb_api_key
```

The ImgBB key is read only by the server-side `/api/upload` route. Do not use
the `NEXT_PUBLIC_` prefix. Restart the dev server after changing `.env.local`.

The server also requires its own `.env` configuration. See the server README
for MongoDB, Better Auth, and Stripe settings.

## Admin credentials

**Admin credentials:** `TBD - assign securely after deployment`

There are no default admin credentials in source control. Create an account,
assign the `admin` role through the protected server workflow, and share
deployment credentials through a secure channel. Never commit passwords,
tokens, MongoDB URIs, Stripe secrets, BetterAuth secrets, or ImgBB keys.

The server seed script creates demo user records for local workflows, but those
records do not include passwords and cannot be used to sign in.

## Key features

- Browse, search, and filter approved active tuition listings.
- Apply to tuitions, save listings, and manage applications.
- Tutor tuition posting, applicant management, and subscription plans.
- Admin role management, tuition moderation, and transaction views.
- Better Auth sessions with short-lived JWT Bearer tokens for protected API
  requests.
- Direct ImgBB profile and tuition-banner image uploads.
- Stripe Checkout and webhook-based plan activation.
- Responsive violet/purple and warm-peach interface with dark/light theme
  support.

## Main client packages

- Next.js 16 and React 19
- Better Auth and MongoDB adapter
- Tailwind CSS 4 and Base UI
- Sonner notifications
- Lucide React icons
- next-themes
