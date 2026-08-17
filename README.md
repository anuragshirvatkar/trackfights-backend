# TrackFights Backend

Express + MongoDB API for TrackFights events, fight cards, votes, and analytics.

Repo: [anuragshirvatkar/trackfights-backend](https://github.com/anuragshirvatkar/trackfights-backend)

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with MongoDB, Cloudinary, and admin login values.

```bash
npm run dev
```

API runs at `http://localhost:5000`. Health check: `GET /api/health`.

## Scripts

- `npm run dev` — start with file watching
- `npm start` — production start

## Notes

Do not commit `.env`. It contains database and admin secrets.
