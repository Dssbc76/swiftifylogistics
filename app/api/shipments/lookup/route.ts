import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Shipment } from "@/models/Shipment"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const trackingNumber = searchParams.get("trackingNumber") || searchParams.get("number")
  if (!trackingNumber) return NextResponse.json({ error: "trackingNumber is required" }, { status: 400 })
  await connectToDatabase()
  const shipment = await Shipment.findOne({ trackingNumber }).lean()
  if (!shipment) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ shipment })
}
