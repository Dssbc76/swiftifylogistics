import { NextResponse } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/db"
import { Shipment } from "@/models/Shipment"

const updateSchema = z.object({
  senderName: z.string().optional(),
  recipientName: z.string().optional(),
  fromCity: z.string().optional(),
  toCity: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  weightKg: z.number().optional(),
  service: z.string().optional(),
  status: z.string().optional(),
  expectedDelivery: z.string().optional(),
  isDraft: z.boolean().optional(),
  steps: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
        status: z.enum(["pending", "active", "completed"]).default("pending"),
        timestamp: z.string(),
        location: z.string().optional(),
      })
    )
    .optional(),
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

export async function GET(_: Request, { params }: { params: { id: string } }) {
  await connectToDatabase()
  const shipment = await Shipment.findById(params.id)
  if (!shipment) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ shipment })
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectToDatabase()
    const json = await req.json()
    const parsed = updateSchema.parse(json)
    const updated = await Shipment.findByIdAndUpdate(params.id, parsed, { new: true })
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json({ shipment: updated })
  } catch (e: any) {
    const message = e?.errors?.[0]?.message || e?.message || "Invalid request"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await connectToDatabase()
  const deleted = await Shipment.findByIdAndDelete(params.id)
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
