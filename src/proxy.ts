import { auth } from '@/lib/auth/server'
import { type NextRequest, NextResponse } from 'next/server'

const neonAuth = auth.middleware({
  loginUrl: '/auth/sign-in',
  publicRoutes: ['/', '/logo', '/robots.txt'],
})

export function proxy(request: NextRequest) {
  return request.method === 'POST' && request.headers.has('next-action')
    ? NextResponse.next()
    : neonAuth(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
