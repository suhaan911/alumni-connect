
# Alumni Connect & Mentorship Platform

A web platform that connects students with alumni for structured mentorship, skill-based discovery and shared opportunities.

Built for the **Mini Project, Academic Year 2026-27**, Department of Artificial Intelligence and Data Science, Shri Madhwa Vadiraja Institute of Technology and Management (SMVITM), Bantakal.

> **Status:** Phase 1 front end is complete and runs on mock data. The Flask + MySQL backend and the scikit-learn matching engine are planned for Phase 2.

---

## The Problem

Student-alumni interaction in colleges is informal and unstructured. Students cannot easily find alumni whose skills and career paths match their interests, alumni have no organised way to offer guidance within their available time, and internship or referral opportunities reach only a few students. Existing alumni portals mostly list profiles and events, and lack skill-based discovery, a managed mentorship process and centralised sharing of opportunities.

## Features

### Students
- Create a profile with skills, interests, branch, year and target role or industry
- Search alumni by skill, industry, company and graduation year
- Get ranked alumni recommendations with a match score and the reasons behind it (adjustable scoring weights)
- Send mentorship requests, track their status (Pending, Accepted, Declined, Completed) and give feedback
- Chat with alumni once a request is accepted
- Browse internships, jobs, referrals and events, with postings relevant to your skills highlighted

### Alumni
- Create a profile with company, role, expertise, graduation year and mentoring availability
- Accept or decline mentorship requests and mark mentorships as completed
- Chat with matched students
- Post, edit and delete internships, jobs, referrals and events
- See mentoring activity and student feedback on a dashboard

### Administrators
- Verify or reject alumni accounts before they become visible
- Moderate and remove postings
- Dashboard with user counts, pending verifications and mentoring statistics

### General
- Role-based access: each user sees only the pages their role allows
- Light and dark mode
- Animated dashboard counters, loading skeletons and toast notifications
- Notification bell for new requests and status changes
- Responsive layout (the sidebar becomes a bottom bar on mobile)

## Tech Stack

| Layer | Technology |
|---|---|
| Front end (current) | React, Vite, React Router, Lucide icons, plain CSS |
| Data (current) | Mock data saved in the browser's `localStorage` |
| Backend (planned) | Python Flask REST API with JWT authentication |
| Database (planned) | MySQL |
| Matching engine (planned) | Python, scikit-learn (profile similarity and weighted scoring) |

## Getting Started

**Requirements:** Node.js 18 or newer.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Then open the address printed in the terminal (usually `http://localhost:5173`).

To create a production build:

```bash
npm run build
npm run preview
```

## Demo Accounts

All demo accounts use the password `1234`.

| Role | Email | Notes |
|---|---|---|
| Student | `student@demo.com` | Has a sample profile and requests |
| Alumni | `alumni@demo.com` | Verified, with incoming requests |
| Admin | `admin@demo.com` | Verification and moderation tools |
| Alumni (pending) | `pending@demo.com` | Shows the "Verification pending" screen |

To reset all sample data, open the browser console and run `localStorage.clear()`, then refresh the page.

## Project Structure

```
src/
  components/   Reusable UI (Layout, AlumniCard, Modal, StatCard, MatchRing, ...)
  context/      Auth, Data, Theme and Toast providers
  data/         Seed data and constants
  pages/        One file per screen (login, dashboards, search, chat, admin, ...)
  services/     Matching logic (scoring and ranking alumni)
  index.css     Global styles and theme variables
```

## How the Matching Works

Each verified alumnus is scored from 0 to 100 against the student's profile using a weighted combination of:

1. Skill and interest overlap
2. Industry or target-role match
3. Experience and academic background (for example, the same branch)
4. Availability

The student sees the ranked list along with short reasons such as "Same industry" or "Available now". The weights can be adjusted from the Matches page. The scoring function lives in `src/services/matching.js`.

## Roadmap (Phase 2)

- [ ] Flask REST API with JWT login and password hashing
- [ ] MySQL database for users, profiles, requests, messages, feedback and postings
- [ ] Replace the mock data functions in `DataContext.jsx` and `AuthContext.jsx` with API calls
- [ ] Port the matching function to Python with scikit-learn
- [ ] Message polling every few seconds for live chat
- [ ] Evaluation with a sample dataset and user testing (match relevance, ease of use, response time)

## Team

**Team Known Tech**

| Name | USN |
|---|---|
| Mohammed Suhan | 4MW24AD019 |
| Mohammed Afreed | 4MW24AD020 |
| Manish S | 4MW24AD018 |
| Sanjan Shetty | 4MW24AD042 |

**Guide:** Sthuthi Bhat, Department of Artificial Intelligence and Data Science, SMVITM, Bantakal

## Screenshots

Add screenshots of the landing page, student dashboard, alumni recommendations, chat and admin dashboard here, for example:

```md
![Landing page](docs/landing.png)
```

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
