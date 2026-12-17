# Pathfinder — AI-Based Career Guidance System

A full-stack web application helping college students discover aligned career paths, identify skill gaps, receive targeted course and certification suggestions, follow personalized 12-week learning roadmaps, and export career counseling reports.

## Project Folder Structure

```
.
├── index.html                  # HTML entry point & Google Fonts
├── metadata.json               # Application metadata & server-side Gemini capability
├── package.json                # Dependencies and scripts
├── server.ts                   # Express server, auth routes, API endpoints, Vite dev middleware
├── server/
│   ├── ai.ts                   # Gemini AI service (@google/genai Interactions API)
│   ├── db.ts                   # Persistent JSON database layer (data/db.json)
│   └── seed.ts                 # Pre-seeded sample students, admin, and career catalog
└── src/
    ├── api.ts                  # Typed client API wrapper
    ├── types.ts                # Shared TypeScript interfaces
    ├── index.css               # Tailwind CSS v4 styles & PDF print layout
    ├── App.tsx                 # Workspace shell (Student & Admin routing)
    └── components/
        ├── LandingAuthPage.tsx # Registration, login, and instant demo access
        ├── StudentOverviewView.tsx
        ├── ProfileView.tsx     # Academic credentials, skill matrix, preferences
        ├── AssessmentView.tsx  # 3-stage skills & interests assessment wizard
        ├── RecommendationsView.tsx # AI matches, course suggestions, 12-week roadmap
        ├── CareerExplorerView.tsx  # Career information dashboard & Gemini advisor
        ├── ReportView.tsx      # Printable PDF, HTML, and TXT career report
        └── AdminDashboardView.tsx  # Analytics, student directory, career catalog CRUD
```

## Installation & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env`):
   - `GEMINI_API_KEY`: Your Gemini API key
   - `APP_URL`: Application base URL
3. Start the full-stack server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Sample Accounts

- **Demo Student**: `ananya.sharma@campus.edu` / `student123` (plus 5 additional seeded students: `rohan.verma@campus.edu`, `priya.nair@campus.edu`, `kabir.patel@campus.edu`, `meera.iyer@campus.edu`, `siddharth.rao@campus.edu`)
- **Demo Admin**: `admin@pathfinder.edu` / `admin123`
