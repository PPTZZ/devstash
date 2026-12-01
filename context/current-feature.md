# Feature Tracking

[//]: # (Never delete the section titles or the comments that explain each section.)
[//]: # (After the status is changed to complete leave only the Current Feature, Status and History sections populated. The content Goals and the Notes can be cleared excepting the descriptive comments.)

## Current Feature

Forgot Password Flow

## Status

In Progress

## Goals

- Add a "Forgot password?" link on the Sign In page (`/sign-in`) that navigates to `/forgot-password`.
- Add password reset token generation and validation utilities in `lib/tokens.ts` using the existing `VerificationToken` Prisma model.
- Add a password reset email helper in `lib/email.ts` using Resend to send `/reset-password?token=...` links.
- Create `POST /api/auth/forgot-password` to generate a reset token and send the reset email without revealing whether an email address is registered.
- Create the `/forgot-password` page where users can submit their email address and see confirmation feedback.
- Create `POST /api/auth/reset-password` to verify the reset token and expiration, update `user.passwordHash` (bcrypt, 12 rounds), and delete the consumed token.
- Create the `/reset-password` page with new password and confirm password fields, token validation/error states, and a success redirect or link to `/sign-in`.

## Notes

- **Constraint:** Use the existing `VerificationToken` Prisma model (`identifier`, `token`, `expires`) for password reset tokens — no schema changes or new models required.
- Namespace `identifier` (e.g., `password-reset:<normalized-email>`) so password reset tokens do not collide with or overwrite email verification tokens.
- Use a shorter expiration window for password reset tokens (e.g., 1 hour) and delete any prior reset tokens for the same identifier before creating a new one.
- Prevent account enumeration by returning a generic success message from `/api/auth/forgot-password` regardless of whether a matching credentials account exists.
- Follow existing auth UI patterns (`/sign-in`, `/register`, `/verify-email`) and email conventions in `lib/email.ts`.

## History

- Switched to `feature/dashboard-ui-phase-2` branch.
- Implemented `SidebarContext` provider to handle responsive sidebar states (collapsible desktop view and overlay mobile drawer).
- Updated `TopBar` to toggle sidebar state on `PanelLeft` button click.
- Built full `Sidebar` component rendering item types with Lucide icons and item counts, favorite collections with star badges, recent collections with counts, and user profile card pinned at bottom.
- Added dynamic item type routes `/items/[type]` and collection routes `/collections/[id]`.
- Verified production build (`pnpm build`) and linting (`pnpm lint`) cleanly.
- Added Dashboard UI Phase 3 spec to `current-feature.md`.
- Created and checked out new Git branch `feature/dashboard-ui-phase-3`.
- Created reusable `ItemTypeIcon` component to map items and collections to distinct Lucide icons and brand colors.
- Built `StatsCards` component displaying 4 overview stat cards: Total Items, Total Collections, Favorite Items, and Favorite Collections.
- Built `CollectionCard` component rendering collection titles, star indicators, item counts, descriptions, options menu, and item type badges.
- Built `ItemCard` component supporting code snippet previews, external link badges, file indicators, tag pills, pin/star badges, and timestamps.
- Updated `app/dashboard/page.tsx` with header, stats cards grid, collections grid, pinned items list, and 10 recent items list.
- Created `app/collections/page.tsx` for full collections listing view.
- Extended `src/lib/mock-data.ts` with 10 total items to satisfy recent items spec.
- Verified ESLint (`pnpm lint`) with 0 errors and 0 warnings.
- Added Prisma + Neon PostgreSQL Setup spec to `current-feature.md`.
- Created and checked out feature branch `feature/prisma-neon-setup`.
- Installed Prisma 7 packages (`prisma@7.9.1`, `@prisma/client`, `@prisma/adapter-neon`, `@neondatabase/serverless`, `ws`).
- Defined complete data model schema in `prisma/schema.prisma` using `provider = "prisma-client"`.
- Created `prisma.config.ts` using `defineConfig` for connection configuration.
- Instantiated database client singleton in `src/lib/db.ts` using `@prisma/adapter-neon` and WebSocket configuration.7
- Generated Prisma Client to `src/generated/prisma`.
- Created `.env` and `.env.example` templates for database connection URLs.
- Added database CLI scripts (`db:generate`, `db:migrate`, `db:deploy`, `db:studio`) to `package.json`.
- Approved pnpm build scripts and verified `npx tsc --noEmit`, `pnpm lint`, and `pnpm build` with 0 errors.
- Executed `pnpm db:migrate --name init`, creating initial migration `20260803081919_init` and verifying `prisma migrate status` is in sync.
- Created `prisma/seed.ts` mapping `src/lib/mock-data.ts` records into database tables and configured seed script in `prisma.config.ts`.
- Executed `pnpm db:seed` successfully populating the user, system item types, collections, items, tags, and item-collection join records.
- Added Seed Data Specification to `current-feature.md`.
- Created and checked out new Git branch `feature/seed-data-setup`.
- Installed `bcryptjs` and updated `prisma/seed.ts` to implement full seed specification with `demo@devstash.io` demo user (bcrypt hashed password, 12 rounds), 7 system item types, and 5 detailed sample collections with real URLs.
- Ran `pnpm db:seed` and verified database output with `pnpm db:test` (1 user, 7 item types, 5 collections, 18 items with tags).
- Verified `npx tsc --noEmit`, `pnpm lint`, and `pnpm build` cleanly with 0 errors.
- Added Dashboard Collections Spec to `current-feature.md`.
- Created and checked out new Git branch `feature/dashboard-collections`.
- Created `lib/db/collections.ts` with `getDashboardCollections`, `getAllCollections`, and `getDashboardStats` functions.
- Updated `app/dashboard/page.tsx` and `app/collections/page.tsx` to fetch collections & stats directly from database in Server Components.
- Updated `CollectionCard.tsx` and `StatsCards.tsx` using `type` definitions and rendered dynamic border color from dominant item type.
- Verified `npx tsc --noEmit`, `pnpm lint`, and `pnpm build` cleanly with 0 errors.
- Added Dashboard Items Spec to `current-feature.md`.
- Created and checked out new Git branch `feature/dashboard-items`.
- Created `lib/db/items.ts` with `getPinnedItems` and `getRecentItems` database query functions.
- Updated `ItemCard.tsx` to support DB `ItemWithDetails` schema, dynamic left border color derived from item type, and date formatting.
- Updated `app/dashboard/page.tsx` to fetch pinned and recent items from Neon PostgreSQL via Prisma.
- Verified `npx tsc --noEmit`, `pnpm lint`, and `pnpm build` cleanly with 0 errors.
- Created and checked out new Git branch `feature/stats-sidebar`.
- Added `getItemTypesWithCounts` and `getItemsByType` database query functions to `lib/db/items.ts`.
- Added `getSidebarCollections` database query function to `lib/db/collections.ts`.
- Updated `app/dashboard/layout.tsx` to asynchronously fetch system item types with item counts and sidebar collections from Neon PostgreSQL database.
- Updated `components/dashboard/Sidebar.tsx` to render system item types with live item counts, favorite collections with star badges, recent collections with colored circle indicators for dominant item types, and a "View all collections" link pointing to `/collections`.
- Updated `app/items/[type]/page.tsx` to fetch and display items by type dynamically from database.
- Updated `lib/db/items.ts` `getItemTypesWithCounts` query to order system item types by `name: "asc"`.
- Updated `components/dashboard/Sidebar.tsx` to sort displayed item types alphabetically by name.
- Reordered `itemTypes` array in `lib/mock-data.ts` to be in alphabetical order (Commands, Files, Images, Links, Notes, Prompts, Snippets).
- Removed `lib/mock-data.ts` file.
- Added `getCollectionById` database query to `lib/db/collections.ts` and updated `app/collections/[id]/page.tsx` to fetch collection from Neon PostgreSQL DB.
- Refactored `ItemTypeIcon.tsx`, `ItemCard.tsx`, `Sidebar.tsx`, and `StatsCards.tsx` to eliminate mock-data dependencies.
- Verified `pnpm lint` and `pnpm build` cleanly with 0 errors.
- Loaded feature spec `context/features/add-pro-badge-sidebar.md` and checked out feature branch `feature/add-pro-badge-sidebar`.
- Created ShadCN UI `Badge` component in `components/ui/badge.tsx`.
- Updated `lib/db/items.ts` `getItemTypesWithCounts` query to include `isProOnly`.
- Updated `components/dashboard/Sidebar.tsx` to render clean, subtle uppercase `PRO` badge for Files and Images item types.
- Verified `pnpm lint` and `pnpm build` cleanly with 0 errors.
- Created and checked out feature branch `feature/quick-wins-db-sidebar`.
- Added composite index `@@index([userId, isFavorite])` to `Collection` model in `prisma/schema.prisma` and generated Prisma Client.
- Optimized `collectionIncludeConfig` in `lib/db/collections.ts` with lean field selection and added `userId` parameter to `getSidebarCollections`.
- Decomposed monolithic `Sidebar.tsx` (372 lines) into 4 modular subcomponents in `components/dashboard/sidebar/` (`SidebarItemTypes.tsx`, `SidebarCollections.tsx`, `SidebarUserProfile.tsx`, `SidebarMobileDrawer.tsx`).
- Verified `pnpm lint` and `pnpm build` cleanly with 0 errors.
- Created and checked out feature branch `feature/memoize-sidebar-context`.
- Memoized `toggleSidebar` and `closeMobileSidebar` with `useCallback` and provider `value` object with `useMemo` in `SidebarContext.tsx`.
- Memoized item types array sorting with `useMemo` and wrapped `SidebarItemTypes`, `SidebarCollections`, and `SidebarUserProfile` in `React.memo`.
- Verified `pnpm lint` (0 errors) and `pnpm build` (clean Next.js compilation).
- Loaded feature spec `context/features/auth-phase-1-spec.md` and checked out feature branch `feature/auth-phase-1`.
- Installed `next-auth@beta` and `@auth/prisma-adapter`.
- Created edge-compatible `auth.config.ts` with GitHub provider.
- Created `auth.ts` for full NextAuth configuration with Prisma adapter and JWT strategy.
- Created `proxy.ts` to protect `/dashboard/*` routes and redirect to NextAuth sign-in.
- Created NextAuth route handler in `app/api/auth/[...nextauth]/route.ts`.
- Extended Session type with `user.id` in `types/next-auth.d.ts`.
- Verified `pnpm lint` and `pnpm build` cleanly with 0 errors.
- Checked out feature branch `feature/auth-phase-2`.
- Configured Credentials provider in `auth.config.ts` (Edge-compatible placeholder) and `auth.ts` (overridden with `bcryptjs` password verification against `db.user`).
- Configured JWT and session callbacks in `auth.ts` to attach `user.id` to the session.
- Created user registration API endpoint at `POST /api/auth/register` with validation, duplicate email check, and 12-round bcrypt password hashing.
- Migrated deprecated `middleware.ts` to `proxy.ts` adhering to Next.js 16 conventions.
- Verified credentials authentication and registration flows; passed `pnpm lint` and `pnpm build` with 0 errors.
- Loaded feature spec `context/features/auth-phase-3-spec.md` and checked out feature branch `feature/auth-phase-3`.
- Configured NextAuth custom sign-in page (`pages: { signIn: "/sign-in" }`) in `auth.config.ts` and updated unauthenticated `/dashboard` redirect in `proxy.ts`.
- Updated `getCurrentUser` in `lib/db/user.ts` to resolve the authenticated session via `auth()` and preserve `image: null` when no OAuth image exists.
- Created reusable `UserAvatar` and `getInitials` component in `components/ui/user-avatar.tsx` handling GitHub profile images and initials fallback.
- Built custom Sign In page in `app/sign-in/page.tsx` with email/password fields, GitHub sign-in button, `/register` link, and form validation/error display.
- Built custom Register page in `app/register/page.tsx` with name, email, password, and confirm password fields, validation, submission to `/api/auth/register`, and redirect to `/sign-in`.
- Updated `SidebarUserProfile.tsx` with `UserAvatar`, username/email display, avatar click dropup menu with "Sign out", and `/profile` icon link.
- Verified `pnpm lint` and `pnpm build` cleanly with 0 errors.
- Checked out feature branch `feature/email-verification-on-register`.
- Installed `resend` and `vitest` (`@vitest/coverage-v8`) packages.
- Created `lib/tokens.ts` with `generateVerificationToken` to generate 24-hour verification tokens in `db.verificationToken`.
- Created `lib/email.ts` with `sendVerificationEmail` using Resend SDK (`RESEND_API_KEY`) to send verification emails with `/verify-email?token=...` links.
- Updated `POST /api/auth/register` to generate a verification token and send a verification email upon registration.
- Created `/api/auth/verify-email` (`POST` and `GET`) and `/verify-email` page to validate tokens, set `user.emailVerified`, and delete used tokens.
- Updated `auth.ts` to block unverified credentials users from signing in (`EmailNotVerifiedError` with `code = "email_not_verified"`).
- Updated `app/register/page.tsx` and `app/sign-in/page.tsx` with email verification status messaging.
- Added Vitest unit tests (`lib/__tests__/tokens.test.ts`, `lib/__tests__/email.test.ts`, `app/api/auth/verify-email/__tests__/route.test.ts`, `app/api/auth/register/__tests__/route.test.ts`) and verified `pnpm test`, `pnpm lint`, and `pnpm build` with 0 errors.
- Checked out feature branch `feature/email-verification-toggle`.
- Created `lib/config.ts` with `isEmailVerificationEnabled()` backed by `ENABLE_EMAIL_VERIFICATION` (fail-safe default `true` unless set to `"false"`) and documented it in `.env.example` / `.env`.
- Updated `POST /api/auth/register` to skip verification token generation and Resend emails, auto-verify new users (`emailVerified`), and return `requiresVerification` when disabled.
- Updated `auth.ts` (`Credentials` provider) to bypass the `emailVerified` check when email verification is disabled.
- Updated `app/register/page.tsx` and `app/sign-in/page.tsx` to skip the "Check your email" screen and show accurate sign-in status banners based on verification requirement.
- Added `lib/__tests__/config.test.ts`, updated `app/api/auth/register/__tests__/route.test.ts`, and verified `pnpm test` (19/19), `pnpm lint`, and `pnpm build` cleanly with 0 errors.
