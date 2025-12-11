import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'https://command-gateway-backend-syef.onrender.com';
const CRON_SECRET = process.env.CRON_SECRET; // Optional: for securing the endpoint

/**
 * Cronjob endpoint that calls your backend
 * This can be triggered by:
 * 1. Vercel Cron (if deployed on Vercel)
 * 2. External cron services (cron-job.org, EasyCron, etc.)
 * 3. Manual HTTP requests
 */
export async function GET(request: NextRequest) {
  // Optional: Verify cron secret for security
  const authHeader = request.headers.get('authorization');
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    // Also check for cron-secret header (Vercel Cron uses this)
    const cronSecret = request.headers.get('cron-secret');
    if (cronSecret !== CRON_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  try {
    // Call your backend
    const response = await fetch(BACKEND_URL, {
      method: 'GET', // Change to POST, PUT, etc. as needed
      headers: {
        'Content-Type': 'application/json',
        // Add any required headers for your backend
        // 'Authorization': `Bearer ${process.env.BACKEND_API_KEY}`,
      },
      // Uncomment and modify if you need to send a body
      // body: JSON.stringify({
      //   // Your payload here
      // }),
    });

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json().catch(() => response.text());

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      backendResponse: data,
    });
  } catch (error) {
    console.error('Cronjob error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// Also support POST method if needed
export async function POST(request: NextRequest) {
  // Optional: Verify cron secret for security
  const authHeader = request.headers.get('authorization');
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    const cronSecret = request.headers.get('cron-secret');
    if (cronSecret !== CRON_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
  }

  try {
    // Optionally read body from the request
    const body = await request.json().catch(() => ({}));

    // Call your backend
    const response = await fetch(BACKEND_URL, {
      method: 'POST', // Change method as needed
      headers: {
        'Content-Type': 'application/json',
        // Add any required headers for your backend
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json().catch(() => response.text());

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      backendResponse: data,
    });
  } catch (error) {
    console.error('Cronjob error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

