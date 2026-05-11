Files added/updated for F2 Mood Tracking

Backend
- health-backend/models/MoodLog.js        [new]
- health-backend/routes/mood.js           [new]
- health-backend/server.js                [updated]

Frontend
- health-frontend/src/pages/MoodTracker.js [new]
- health-frontend/src/pages/Home.js        [updated]
- health-frontend/src/index.css            [updated]

What this patch gives you
- Full Mood Tracking page
- Color-based emotion cards
- Soft grain gradient styling
- Save / list / edit / delete mood entries
- Home dashboard card now pulls latest mood
- One mood entry per day per user (same date = update)

How to apply
1. Copy these files into your branch, replacing existing files when prompted.
2. Start backend and frontend as usual.
3. Make sure MongoDB is running and backend .env is configured.

Backend routes added
- GET    /api/mood
- GET    /api/mood/latest
- POST   /api/mood
- PUT    /api/mood/:id
- DELETE /api/mood/:id
