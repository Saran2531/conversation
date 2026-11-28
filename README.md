# ExploreChat – Modern & Secure Social Media Platform

A full-stack, responsive, modern social media web application built for the **CodeAlpha Full Stack Development Internship – Task 2**.

---

## 🌐 Live Application Access

| Component | URL | Status |
| :--- | :--- | :--- |
| **Frontend Web App** | [http://localhost:5173](http://localhost:5173) | 🟢 **Running** (Modern UI/UX) |
| **Backend REST API** | [http://localhost:5000](http://localhost:5000) | 🟢 **Running** (Hardened & Protected) |
| **API Health Check** | [http://localhost:5000/api/health](http://localhost:5000/api/health) | 🟢 **Online** |

---

## 🎨 New Brand Identity & Modern UI/UX

- **Brand Name:** **ExploreChat**
- **Original Logo & Favicon:** Custom glowing gradient compass-chat fusion icon (`#6366f1` to `#8b5cf6` to `#06b6d4`).
- **Modern Technology Design System:**
  - Futuristic dark slate aesthetic (`#090d16` canvas, `#111726` surface cards).
  - Glassmorphic accents with subtle borders (`rgba(255, 255, 255, 0.08)`) and electric neon glows.
  - Interactive reaction pills (Heart with animated burst, comments count, share, save).
  - Modern "Creator Discovery Circles" with active pulsing gradient rings.
  - Dedicated Profile Hero with cover gradient banners and verified member badges.
  - Responsive desktop sidebar + mobile glass navigation bar.

---

## 🛡️ Enterprise-Grade Security & Safety

1. **Helmet HTTP Protection:**
   - Hides `X-Powered-By: Express` header to prevent server reconnaissance.
   - Sets strict `X-Content-Type-Options: nosniff` preventing MIME confusion attacks.
   - Enforces `X-Frame-Options: SAMEORIGIN` protecting against clickjacking.

2. **Anti-Brute-Force Rate Limiting (`express-rate-limit`):**
   - **Auth Guard:** Maximum 25 authentication requests per 15 minutes per IP on `/api/auth/login` and `/api/auth/register` to block password guessing attacks and credential stuffing.
   - **Global Guard:** 300 requests per 15 minutes per IP across all general API endpoints to prevent DDoS and spam.

3. **Input Sanitization & Safe Uploads:**
   - Strict input length caps on bios, captions, and comments.
   - File upload type validation in Multer (strictly restricting uploads to `image/jpeg`, `image/png`, `image/webp`, `image/gif`).
   - 10MB payload size limits to protect against memory exhaustion attacks.

4. **Cryptographic Protection:**
   - Passwords hashed using `bcryptjs` with salt rounds = 10.
   - Stateless JWT tokens signed with HMAC SHA-256 and 30-day expiration.

---

## 🔑 Demo Logins (1-Click on Login Page)

You can click any of the autofill buttons on the login screen or use these credentials:

| Username | Email | Password | Role / Bio |
| :--- | :--- | :--- | :--- |
| `alex_codes` | `alex@example.com` | `password123` | Full Stack Engineer & Tech Writer |
| `sarah.j` | `sarah@example.com` | `password123` | Photographer & Travel Enthusiast |
| `elena_art` | `elena@example.com` | `password123` | Digital Creator & Visual Designer |

---

## 🚀 Mandatory Features Implemented

1. **User Profiles:**
   - Full profile view at `/profile/:id` with user avatar, name, username, bio, and total posts count.
   - Interactive **Followers** and **Following** modals.
   - **Edit Profile** modal to update name, bio, and upload a new profile picture.
2. **Create Posts:**
   - Modal to create posts supporting direct device file uploads (via Multer) or image URLs.
   - Live media preview, caption input, and character counter.
3. **Display Posts (Home Feed):**
   - Real-time feed with author details, timestamp, image, and captions.
   - Discovery circles with gradient rings.
   - Right sidebar with suggested creators to follow.
4. **Add Comments:**
   - Add comments directly under any post.
   - Author moderation: users can delete their own comments, and post owners can delete any comment on their post.
5. **Like and Unlike Posts:**
   - Double-click image to like or click the reaction pill.
   - Animated heart burst effect.
   - Atomic database operations (`$addToSet` and `$pull`) preventing duplicate likes.
6. **Follow & Unfollow System:**
   - Direct follow/unfollow on profiles, suggested creators list, and search results.
   - Instant count updates while preventing self-follows and duplicates.
7. **Search Users:**
   - Real-time debounced search by username or name under the **Discover People** tab.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, React Router v6, Axios, Lucide React, HTML5, CSS3, Vite
- **Backend:** Node.js, Express.js, Helmet, Express-Rate-Limit, REST APIs, Multer, CORS, Dotenv
- **Database:** MongoDB, Mongoose ODM
- **Authentication:** JSON Web Tokens (JWT), bcryptjs
