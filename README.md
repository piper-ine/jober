# Jober

Jober is a lightweight job search tracker for keeping applications, contacts, notes, and follow-ups in one private workspace.

The app helps you see where every vacancy stands: from wishlist and applied roles to interviews, offers, rejections, and archived opportunities.

## Features

- Email/password registration and login
- Protected dashboard with user-specific data
- CRUD for job applications
- Application statuses and pipeline counters
- Salary range, source, job URL, location, applied date, and follow-up date
- Contacts for each application
- Activity history: notes, emails, calls, interviews, follow-ups
- Upcoming follow-up panel
- Clean dashboard UI with `lucide-react` icons

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- lucide-react

## Getting Started

Install dependencies:

```bash
npm install
```

Create `.env` in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
```

Run Prisma migrations:

```bash
npx prisma migrate dev
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Database Models

- `User` - account data and ownership
- `Session` - secure login sessions
- `Application` - tracked job applications
- `Contact` - recruiters, hiring managers, and other contacts
- `Activity` - notes and timeline events for each application

## Project Structure

```text
app/
  actions/          Server actions for auth and CRUD
  components/       Shared UI components
  dashboard/        Main authenticated workspace
  login/            Login page
  register/         Registration page
lib/
  auth.ts           Session helpers
  password.ts       Password hashing and verification
  prisma.ts         Prisma client
  validation.ts     Form validation
prisma/
  schema.prisma     Database schema
```

## Statuses

Applications can move through these statuses:

- Wishlist
- Applied
- Interview
- Offer
- Rejected
- Withdrawn
- Archived
