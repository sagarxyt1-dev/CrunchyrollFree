# Anime Voucher Generator

A premium, anime-inspired access voucher generator website with a powerful private admin dashboard.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Admin Setup](#admin-setup)
- [Running the Project](#running-the-project)
- [Deployment](#deployment)
- [API Endpoints](#api-endpoints)
- [Security](#security)

## Features

### Customer Features
- **Anime-inspired UI** with OLED black background, animated gradient borders, and neon glow
- **Generate button** for obtaining authorized promotional vouchers
- **Two distribution modes**: Reusable demo codes and Single-use authorized vouchers
- **Stock availability indicator** showing real-time remaining codes
- **Fully responsive design** working on mobile, tablet, and desktop
- **Reduced-motion accessibility** support
- **Glassmorphism cards** with smooth animations
- **Copy to clipboard** functionality with success notification

### Admin Features
- **Secure admin login** with role-based access control
- **Stock Manager** - Add, edit, delete, and toggle stock items
- **Bulk Import** - Import vouchers from text/CSV
- **Distribution History** - View all voucher assignments
- **Website Customization** - Full control over branding and appearance
- **Announcements** - Create and manage site announcements
- **FAQ Manager** - Add and remove frequently asked questions
- **Analytics** - Track visits and generates
- **Maintenance Mode** - Toggle website availability
- **Responsive collapsible sidebar**

### Technical Features
- **Server-side security** - All sensitive operations handled on backend
- **Role-based access control** - Only authenticated admins can access dashboard
- **Atomic database transactions** - Prevent duplicate voucher assignments
- **Rate limiting** - Protection against automated abuse
- **Input validation** - Comprehensive form validation
- **Activity logging** - Track all administrative actions
- **Environment variable configuration** - No hardcoded secrets

## Prerequisites

- Node.js 18+ or Bun
- Supabase account and project
- Modern web browser

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/anime-voucher-generator.git
cd anime-voucher-generator
```

### 2. Install dependencies
```bash
bun install
# or
npm install
```

### 3. Set up Supabase
Create a new Supabase project at https://supabase.com and get your:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 4. Database Setup
Run the SQL schema against your Supabase project:

```bash
supabase db execute < supabase/schema.sql
```

Or manually apply the schema using the Supabase SQL Editor.

### 5. Environment variables
Create a `.env.local` file:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 6. Run the development server
```bash
bun run dev
# or
npm run dev
```

The site will be available at `http://localhost:3000`

### 7. Admin login
Access the admin dashboard at `http://localhost:3000/admin/login`

Default setup requires creating an admin profile in the database. See "Admin Setup" below.

## Database Schema

The project uses Supabase PostgreSQL with the following key tables:

- **admin_profiles** - Administrator accounts with roles
- **stock_items** - Voucher codes and configuration
- **stock_distribution_mode** - Distribution mode settings
- **voucher_assignments** - Code assignment tracking
- **website_settings** - Site customization options
- **announcements** - Site announcements
- **faqs** - Frequently asked questions
- **activity_logs** - Administrative action logs
- **website_analytics** - Website performance metrics

Key functions:
- `assign_single_use_voucher()` - Atomically assigns a single-use voucher
- `get_reusable_code()` - Gets a random reusable code
- `get_available_stock_count()` - Gets total active stock count
- `get_reusable_stock_count()` - Gets reusable stock count
- `get_single_use_remaining_count()` - Gets remaining single-use stock

## Environment Variables

Create `.env.local` from `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Application settings
NEXT_PUBLIC_APP_NAME=Anime Voucher Generator
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Rate limiting
NEXT_PUBLIC_RATE_LIMIT_WINDOW_MS=60000
NEXT_PUBLIC_RATE_LIMIT_MAX_REQUESTS=10

# Features
NEXT_PUBLIC_ENABLE_STOCK_COUNTER=true
NEXT_PUBLIC_ENABLE_MAINTENANCE_MODE=false
```

## Admin Setup

### 1. Create admin profile
After setting up Supabase, create the first admin profile:

```sql
INSERT INTO admin_profiles (email, name, role)
VALUES ('admin@anime-voucher.example.com', 'Administrator', 'admin');
```

### 2. Set up initial stock
Add initial voucher codes:

```sql
-- Reusable demo codes
INSERT INTO stock_items (code, type) VALUES 
  ('DEMO-CRUNCHYROLL-001', 'reusable'),
  ('DEMO-CRUNCHYROLL-002', 'reusable');

-- Single-use vouchers
INSERT INTO stock_items (code, type) VALUES 
  ('VOUCHER-ANIME-001', 'single_use'),
  ('VOUCHER-ANIME-002', 'single_use');
```

### 3. Configure distribution mode
The `stock_distribution_mode` table is pre-configured with both modes.

### 4. Log in
Use the credentials you created to access `/admin/login`.

## Running the Project

### Development
```bash
bun run dev
```

The development server will start at `http://localhost:3000` with hot reload.

### Production Build
```bash
bun run build
```

### Start Production Server
```bash
bun start
```

### Deployment
The project is compatible with:
- **Vercel** - Recommended for Next.js apps
- **Railway** - Full-stack Node.js hosting
- **Render** - Node.js hosting platform
- **Fly.io** - Full-stack deployment

For Vercel deployment, ensure all environment variables are set in the dashboard.

## API Endpoints

### POST `/api/generate`
Generates a voucher code.

**Query Parameters:**
- `mode` - `'reusable'` or `'single_use'` (optional, defaults to `single_use`)

**Response:**
```json
{
  "success": true,
  "code": "VOUCHER-CODE-123",
  "mode": "single_use",
  "stock_count": 5,
  "message": "Your code has been generated successfully!"
}
```

Error responses:
- `429` - Rate limit exceeded
- `400` - No stock available
- `500` - Server error

## Security Features

### Server-Side Protection
- All authentication handled on backend
- Role-based access control via Supabase
- Database row-level security policies
- Atomic transactions for voucher allocation
- Input validation on all API endpoints

### Rate Limiting
- 10 requests per minute per IP
- Configurable via environment variables
- Returns `429` status when exceeded

### Data Protection
- No personal streaming credentials collected
- No password storage (uses Supabase Auth)
- IP logging only for rate limiting purposes
- All stock data protected via RLS policies

### Prevention Measures
- CSRF protection via Supabase
- Input sanitization on all forms
- File upload validation (if implementing future features)
- Prepared statements for all database queries

## Project Structure

```
anime-voucher-generator/
├── app/                    # Next.js App Router
│   ├── admin/              # Admin dashboard
│   │   ├── login/          # Admin login page
│   │   └── dashboard/      # Dashboard pages
│   ├── api/                # API routes
│   │   └── generate/       # Voucher generation endpoint
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Homepage
├── components/             # React components
│   ├── HomePage.tsx        # Customer homepage
│   └── useReducedMotion.ts # Reduced motion hook
├── services/               # Business logic
│   └── voucherService.ts   # All server operations
├── supabase/               # Database schema and policies
│   └── schema.sql          # Complete SQL schema
├── styles/                 # Global styles
│   └── globals.css         # Tailwind + custom CSS
├── types/                  # TypeScript types
├── lib/                    # Utility libraries
│   └── supabaseClient.ts   # Supabase client configuration
└── public/                 # Static assets
```

## Testing

### Manual Testing Checklist
- [ ] Generate voucher as customer
- [ ] Test both reusable and single-use modes
- [ ] Test rate limiting (make 11+ requests quickly)
- [ ] Test admin login
- [ ] Add stock items as admin
- [ ] Toggle stock active/inactive
- [ ] Bulk import codes
- [ ] Customize website settings
- [ ] Create announcements
- [ ] Add FAQs
- [ ] Test reduced-motion preference
- [ ] Test on mobile/responsive

### Rate Limiting Test
Make multiple rapid requests to verify the rate limiter:
```bash
for i in {1..15}; do
  curl -s -X POST http://localhost:3000/api/generate \
    -H "Content-Type: application/json" \
    -d '{"mode":"reusable"}' | head -1
done
```

Expected: Requests 1-10 succeed, request 11+ gets 429 rate limit error.

## Disclaimer

This project generates authorized promotional vouchers controlled by administrators.
It does not:
- Collect or distribute personal streaming account usernames/passwords
- Implement unofficial streaming authentication
- Bypass subscription restrictions
- Access third-party streaming services

All vouchers are managed entirely by the administrator through the dashboard.