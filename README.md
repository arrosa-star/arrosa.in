# ARROSA — AI-Powered Personal Finance & Small Business Management Platform

**Tagline:** *"Run Your Business. Not Your Paperwork."*

ARROSA is a full-stack FinTech SaaS web application built with React, TypeScript, Tailwind CSS, Recharts, jsPDF, and an Express + SQLite backend (with a complete Supabase/PostgreSQL schema & RLS migration ready for cloud deployment).

## Features

- **Public Marketing Website:** Home, Features, About, Contact, Privacy Policy, Terms & Conditions, and responsive sticky navigation.
- **Authentication & Onboarding:** Registration, Login, Logout, Forgot Password, Password Reset, protected dashboard routes, and guided Business Profile setup.
- **Smart Invoice Generator (Split-Screen):** Form on left + real-time A4 preview on right, auto-generated sequential invoice numbers, item-level GST slabs (`0%`, `5%`, `12%`, `18%`, `28%`), automatic Intra-State (`CGST + SGST`) vs Inter-State (`IGST`) determination, Tax Exclusive & Inclusive pricing, Draft/Sent workflows, and crisp A4 PDF export.
- **Customer Management:** Full CRUD, search, customer auto-fill inside invoices, total billed/received/outstanding ledger, and per-customer invoice & payment history.
- **Payment Tracking System:** Record partial or full payments (`UPI`, `Cash`, `Bank Transfer`, `Cheque`, `Other`), automatic status transitions (`UNPAID` → `PARTIALLY_PAID` → `PAID`), overpayment prevention, and payment history.
- **Expense Management:** Categorized expense tracking across 9 categories, search & date filtering, receipt file uploads, and monthly/category breakdowns.
- **Financial Dashboard & Reports:** Live KPIs (`Total Revenue`, `Total Expenses`, `Outstanding Payments`, `Net Profit`), Revenue vs Expenses (6M/12M), Expense Category Donut, Payment Status Breakdown, Monthly Revenue Bar chart, and CSV/PDF report exports.
- **AI Financial Assistant:** Server-side integration with Google Gemini or OpenAI grounded in the authenticated user's live financial snapshot (displays clear setup guidance if no API key is configured).

## Quick Start

1. Copy `.env.example` to `.env` and optionally configure `GEMINI_API_KEY` or `OPENAI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run development servers (Frontend + Backend API):
   ```bash
   npm run dev
   ```
   Or build and run the unified production server:
   ```bash
   npm run build
   npm start
   ```
4. Run end-to-end automated tests:
   ```bash
   npm run test:e2e
   ```

## Demo Account

Use **Explore Demo Workspace** on the Login page (`demo@arrosa.in` / `Demo@1234`) to inspect a populated workspace. Demo data is isolated exclusively to the demo user and never mixed with newly registered accounts.

## Supabase / PostgreSQL Schema

The full PostgreSQL schema with `NUMERIC(14, 2)` decimal columns, foreign keys, and Row Level Security (RLS) policies is located at [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
