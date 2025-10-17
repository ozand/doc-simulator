import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple rate limiting using memory (for development)
const rateLimit = new Map();

export async function middleware(request: NextRequest) {
  // Only apply rate limiting to API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const ip = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? '127.0.0.1';
    const now = Date.now();
    const windowStart = now - 10 * 1000; // 10 seconds window
    
    // Clean old entries
    rateLimit.forEach((timestamps, key) => {
      const validTimestamps = timestamps.filter((t: number) => t > windowStart);
      if (validTimestamps.length === 0) {
        rateLimit.delete(key);
      } else {
        rateLimit.set(key, validTimestamps);
      }
    });
    
    // Check current IP
    const timestamps = rateLimit.get(ip) || [];
    const recentTimestamps = timestamps.filter((t: number) => t > windowStart);
    
    if (recentTimestamps.length >= 10) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: {
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + 10000).toISOString(),
        },
      });
    }
    
    // Add current timestamp
    recentTimestamps.push(now);
    rateLimit.set(ip, recentTimestamps);
    
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', '10');
    response.headers.set('X-RateLimit-Remaining', String(10 - recentTimestamps.length));
    response.headers.set('X-RateLimit-Reset', new Date(Date.now() + 10000).toISOString());

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};