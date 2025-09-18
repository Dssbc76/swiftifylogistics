import { cookies } from "next/headers"

// WARNING: For production, prefer using environment variables.
// Per request, we provide defaults in code. You can override with .env.local
// ADMIN_EMAIL, ADMIN_PASSWORD, and AUTH_COOKIE_NAME.
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@swiftifylogistics.online"
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin!234"
export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "ADMIN_SESSION"

export function verifyCredentials(email: string, password: string) {
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD
}

export function setAdminSession() {
  const cookieStore = cookies()
  cookieStore.set(AUTH_COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  })
}

export function clearAdminSession() {
  const cookieStore = cookies()
  cookieStore.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

export function hasAdminSession() {
  const cookieStore = cookies()
  return cookieStore.get(AUTH_COOKIE_NAME)?.value === "1"
}
