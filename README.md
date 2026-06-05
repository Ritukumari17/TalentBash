# TalentDash

TalentDash is a verified compensation intelligence platform for tech professionals. Instead of relying on anecdotal claims, it aggregates structured, comparable, and decision-ready salary data so software engineers can benchmark their true market value.

## Stack
- Next.js 15 (App Router)
- Tailwind CSS v4
- Prisma + PostgreSQL (Vercel Postgres)
- Zod

## Running locally

```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

## Engineering Decisions

**Caching & Performance**
I opted to heavily rely on Next.js App Router's advanced caching strategies to keep infrastructure costs near zero. The `/companies/[slug]` pages use Static Generation with ISR to rebuild daily since company averages rarely shift minute-by-minute. The API routes utilize Edge `Cache-Control` (`stale-while-revalidate`) headers to absorb traffic spikes without hitting the database repeatedly.

**Database Normalization**
I decided to normalize the `Company` entity but denormalized company location and slug strings directly into the `Salary` table. The hardest decision here was balancing normalization purity against query performance; I realized that computing aggregations on a massive `Salary` table would be much faster if it didn't require constant SQL JOINs for the most common table views. 

**Deployment Strategy**
The app is natively configured for Vercel Serverless deployments using Vercel Postgres, utilizing `POSTGRES_PRISMA_URL` out-of-the-box.
