# GlowHub Backend

Backend API for GlowHub, a makeup platform with articles, artist profiles,
portfolio galleries, consultation bookings, subscriptions, moderation,
complaints, image uploads, email notifications, and an AI assistant.

## Stack

- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT access tokens and httpOnly refresh cookies
- Cloudinary for image uploads
- Nodemailer for email notifications
- Swagger UI for API documentation

## Main API Areas

- `/api/auth` - registration, login, refresh, logout
- `/api/user` - current user, avatar upload, protected user operations
- `/api/posts` - posts, moderation statuses, related posts
- `/api/comments` - post comments
- `/api/complaints` - complaints and admin review
- `/api/gallery` - artist portfolio images
- `/api/images` - generic image upload for post content
- `/api/artists` - public artist profiles and artist profile updates
- `/api/bookings` - consultation requests and artist booking management
- `/api/subscriptions` - reader subscriptions to artist updates
- `/api/chat` - persisted AI assistant sessions

Swagger UI is available at `/api-docs`; the raw OpenAPI JSON is available at
`/api-docs.json`.

## Environment

Create `.env` in the backend root. Do not commit it.

```env
PORT=3000
MONGODB_URI=<mongodb-uri>
FRONTEND_URL=http://localhost:5173

ACCESS_SECRET=<access-token-secret>
REFRESH_SECRET=<refresh-token-secret>
ACCESS_EXPIRATION=15m
REFRESH_EXPIRATION=7d

CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=<email>
SMTP_PASS=<app-password>
SMTP_FROM="GlowHub <email>"

OPENAI_API_KEY=<openai-api-key>
OPENAI_MODEL=gpt-4o-mini
```

SMTP and OpenAI are optional at runtime. If SMTP is missing, email sending is
skipped. If OpenAI is missing, chat endpoints return a service-unavailable
response.

## Scripts

```bash
npm install
npm run dev
npm run build
npm start
```

## Roles

- `reader` - reads posts, comments, subscribes to artists, sends complaints,
  uses the AI chat.
- `writer` - manages artist profile, gallery, posts, and consultation bookings.
- `admin` - moderates posts and complaints.

## Notes

- Uploaded files are handled in memory by Multer and then sent to Cloudinary.
- Refresh tokens are stored in httpOnly cookies.
- New and edited posts are moderated before public publication.
- Email notifications are sent for consultation bookings and newly approved
  posts from subscribed artists.