import mongoose, { Schema, model, models } from "mongoose"

export type TrackingStep = {
  title: string
  description: string
  status: "pending" | "active" | "completed"
  timestamp: string
  location: string
}

export interface IShipment extends mongoose.Document {
  trackingNumber: string
  senderName?: string
  recipientName?: string
  fromCity?: string
  toCity?: string
  phone?: string
  email?: string
  weightKg?: number
  service?: string
  status?: string
  expectedDelivery?: string
  steps: TrackingStep[]
  isDraft: boolean
  pricing?: {
    currency?: string
    distance?: number
    base?: number
    fuel?: number
    insurance?: number
    promoPct?: number
    subtotal?: number
    total?: number
  }
  createdAt: Date
  updatedAt: Date
}

const TrackingStepSchema = new Schema<TrackingStep>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ["pending", "active", "completed"], default: "pending" },
  timestamp: { type: String, required: true },
  location: { type: String, required: true },
})

const ShipmentSchema = new Schema<IShipment>(
  {
    trackingNumber: { type: String, required: true, unique: true, index: true },
    senderName: String,
    recipientName: String,
    fromCity: String,
    toCity: String,
    phone: String,
    email: String,
    weightKg: Number,
    service: String,
    status: String,
    expectedDelivery: String,
    steps: { type: [TrackingStepSchema], default: [] },
    pricing: {
      currency: { type: String },
      distance: { type: Number },
      base: { type: Number },
      fuel: { type: Number },
      insurance: { type: Number },
      promoPct: { type: Number },
      subtotal: { type: Number },
      total: { type: Number },
    },
    isDraft: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export const Shipment = models.Shipment || model<IShipment>("Shipment", ShipmentSchema)
