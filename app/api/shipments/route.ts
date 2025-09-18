import { NextResponse } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/db"
import { Shipment } from "@/models/Shipment"

const shipmentSchema = z.object({
  trackingNumber: z.string().min(3),
  senderName: z.string().min(1),
  recipientName: z.string().min(1),
  fromCity: z.string().min(1),
  toCity: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email(),
  weightKg: z.number(),
  service: z.string().min(1),
  status: z.string().min(1),
  expectedDelivery: z.string().min(1),
  isDraft: z.boolean().default(false),
  steps: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        status: z.enum(["pending", "active", "completed"]).default("pending"),
        timestamp: z.string().min(1),
        location: z.string().min(1),
      })
    )
    .min(1, "At least one delivery step is required"),
  pricing: z
    .object({
      currency: z.string().optional(),
      distance: z.number().optional(),
      base: z.number().optional(),
      fuel: z.number().optional(),
      insurance: z.number().optional(),
      promoPct: z.number().optional(),
      subtotal: z.number().optional(),
      total: z.number().optional(),
    })
    .optional(),
})

export async function GET() {
  await connectToDatabase()
  const shipments = await Shipment.find({}).sort({ createdAt: -1 }).lean()
  return NextResponse.json({ shipments })
}

export async function POST(req: Request) {
  try {
    await connectToDatabase()
    const json = await req.json()
    const parsed = shipmentSchema.parse(json)
    // default currency if pricing provided without currency
    if (parsed.pricing && !parsed.pricing.currency) {
      parsed.pricing.currency = process.env.DEFAULT_CURRENCY || "USD"
    }
    const created = await Shipment.create(parsed)
    return NextResponse.json({ shipment: created }, { status: 201 })
  } catch (e: any) {
    const message = e?.errors?.[0]?.message || e?.message || "Invalid request"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
