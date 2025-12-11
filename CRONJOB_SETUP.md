# Cronjob Setup Guide

This project includes a cronjob endpoint that calls your backend at `https://command-gateway-backend-syef.onrender.com`.

## Files Created

- `app/api/cron/route.ts` - The API route handler for the cronjob
- `vercel.json` - Configuration for Vercel Cron (if deploying to Vercel)

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Backend URL
BACKEND_URL=https://command-gateway-backend-syef.onrender.com

# Optional: Secret to secure your cron endpoint
# Set this in your deployment environment and use it in external cron services
CRON_SECRET=your-secret-key-here

# Optional: Backend API key if your backend requires authentication
# BACKEND_API_KEY=your-backend-api-key
```

## Setup Options

### Option 1: Vercel Cron (Recommended if deploying to Vercel)

1. Deploy your Next.js app to Vercel
2. The `vercel.json` file is already configured to run the cronjob every hour
3. To change the schedule, edit the `schedule` field in `vercel.json`:
   - `"0 * * * *"` - Every hour
   - `"0 0 * * *"` - Every day at midnight
   - `"*/15 * * * *"` - Every 15 minutes
   - See [cron expression format](https://crontab.guru/) for more options

4. Set the `CRON_SECRET` environment variable in Vercel dashboard
5. Vercel will automatically trigger the cronjob according to the schedule

### Option 2: External Cron Service

Use services like [cron-job.org](https://cron-job.org), [EasyCron](https://www.easycron.com), or [UptimeRobot](https://uptimerobot.com):

1. Deploy your Next.js app (Vercel, Railway, Render, etc.)
2. Get your deployed URL (e.g., `https://your-app.vercel.app`)
3. Set up a cron job that calls: `https://your-app.vercel.app/api/cron`
4. If you set `CRON_SECRET`, add it as a header:
   - Header name: `Authorization`
   - Header value: `Bearer your-secret-key-here`
   - OR use header name: `cron-secret` with value: `your-secret-key-here`

### Option 3: Manual Testing

You can manually trigger the cronjob by visiting:
- `http://localhost:3000/api/cron` (development)
- `https://your-deployed-url.com/api/cron` (production)

Or using curl:
```bash
curl https://your-deployed-url.com/api/cron
```

With authentication:
```bash
curl -H "Authorization: Bearer your-secret-key-here" https://your-deployed-url.com/api/cron
```

## Customizing the Cronjob

Edit `app/api/cron/route.ts` to:

1. **Change the HTTP method** - Modify the `method` in the `fetch` call
2. **Add request body** - Uncomment and modify the `body` section
3. **Add headers** - Uncomment and modify the `headers` section
4. **Change the endpoint** - Modify the `BACKEND_URL` or add a specific path

Example: If your backend has a specific endpoint:
```typescript
const response = await fetch(`${BACKEND_URL}/api/specific-endpoint`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.BACKEND_API_KEY}`,
  },
  body: JSON.stringify({
    action: 'sync',
    timestamp: new Date().toISOString(),
  }),
});
```

## Monitoring

The cronjob returns a JSON response with:
- `success`: Boolean indicating if the call was successful
- `timestamp`: ISO timestamp of when the cronjob ran
- `backendResponse`: The response from your backend (or `error` if failed)

You can monitor these responses in your deployment logs or set up error tracking.

