import { NextResponse } from "next/server"
import { clearAdminSession } from "@/lib/auth"

export async function POST() {
  try {
    clearAdminSession()
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
