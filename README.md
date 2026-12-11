# MiztahRanking Enterprises Limited — Website Starter

A custom corporate website starter using React + TypeScript + Vite on the frontend and Express + Prisma + PostgreSQL on the backend.

## Current build
- Responsive corporate frontend with Home, About, Businesses, Approach and Contact views.
- Navy, gold and white visual identity inspired by institutional/corporate websites.
- Initial business portfolio content for Digital Tech Hub, Hair Dressing Salon and Agro Farm.
- Express API scaffold, contact inquiry storage, public business/news endpoints, admin login, overview and inquiry/business management endpoints.
- Prisma data models for admin users, website content, business divisions, projects, news and contact inquiries.

## Requirements
- Node.js 20+
- PostgreSQL

## Setup
1. Open this folder in VS Code.
2. Run `npm install` in the project root.
3. Copy `server/.env.example` to `server/.env` and set your PostgreSQL connection string and a long random JWT secret.
4. Run `npm run db:generate`.
5. Run `npm run db:push`.
6. Run `npm run dev`.
7. Open `http://localhost:5173`.

The API runs on `http://localhost:5550`.

## Important before production
- Create the first administrator securely (a one-time seed/setup script is still required); do not expose public admin registration.
- Connect the contact form to `POST /api/contact` and show API success/error feedback in the frontend.
- Add CRUD screens for projects, news and editable site content.
- Add image upload/storage, email notifications, rate limiting, CSRF/security headers, validation, audit logging and backups.
- Replace placeholder contact information and confirm all company descriptions, operational statuses, addresses and social links.
- Replace remote stock photography with licensed company-specific imagery.
- Configure production environment variables, HTTPS, domain, hosting and database backups.

## Brand content notes
The salon and agro ventures are described as planned divisions, not as currently operating businesses. Confirm legal registration details and public-facing contact information before launch.
