"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Package, Truck, MapPin, CheckCircle, Clock, ArrowLeft, DollarSign, CreditCard, Percent, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useState, useEffect, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { formatMoney, getCurrency } from "@/lib/utils"
import { ContactSupportDialog } from "@/components/ContactSupportDialog"

const trackingSteps = [
  {
    id: 1,
    title: "Order Placed",
    description: "Your shipment has been created",
    icon: Package,
    status: "completed",
    timestamp: "2025-01-15 09:30 AM",
  },
  {
    id: 2,
    title: "Picked Up",
    description: "Package collected from sender",
    icon: Truck,
    status: "completed",
    timestamp: "2025-01-15 02:15 PM",
  },
  {
    id: 3,
    title: "In Transit",
    description: "Package is on its way to destination",
    icon: MapPin,
    status: "active",
    timestamp: "2025-01-16 08:45 AM",
  },
  {
    id: 4,
    title: "Out for Delivery",
    description: "Package is out for final delivery",
    icon: Truck,
    status: "pending",
    timestamp: "Expected: 2025-01-17 10:00 AM",
  },
  {
    id: 5,
    title: "Delivered",
    description: "Package successfully delivered",
    icon: CheckCircle,
    status: "pending",
    timestamp: "Expected: 2025-01-17 12:00 PM",
  },
]

export default function TrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState("")
  const [showResults, setShowResults] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [shipment, setShipment] = useState<any | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [supportOpen, setSupportOpen] = useState(false)
  const searchParams = useSearchParams()
  const currency = getCurrency()

  // Derive a fun, deterministic cost breakdown from the tracking number for demo UX
  const pricing = useMemo(() => {
    const seed = (trackingNumber || "SW123456789").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    const distance = 400 + (seed % 1800) // miles
    const weight = 1 + ((seed % 25) / 2) // kg
    const baseRate = 0.45 // $ per mile baseline
    const weightSurcharge = weight * 0.7 // $ per kg factor
    const serviceMultiplier = 1.2 // express vibe
    const fuelSurchargePct = 7 + (seed % 5) // percent
    const base = distance * baseRate * serviceMultiplier + weightSurcharge * 10
    const fuel = (fuelSurchargePct / 100) * base
    const insurance = 2 + (seed % 4)
    const subtotal = base + fuel + insurance
    const promoPct = (seed % 3) === 0 ? 10 : 0
    const promo = (promoPct / 100) * subtotal
    const total = Math.max(9.99, subtotal - promo)
    return { distance, weight: Number(weight.toFixed(1)), fuelSurchargePct, promoPct, base, fuel, insurance, promo, subtotal, total }
  }, [trackingNumber])

  // Prefer backend pricing if present
  const displayedPricing = useMemo(() => {
    if (shipment?.pricing) {
      const p = shipment.pricing
      return {
        distance: p.distance ?? pricing.distance,
        weight: shipment.weightKg ?? pricing.weight,
        fuelSurchargePct: p.promoPct != null ? pricing.fuelSurchargePct : pricing.fuelSurchargePct, // keep demo fuel surcharge label if not provided
        promoPct: p.promoPct ?? pricing.promoPct,
        base: p.base ?? pricing.base,
        fuel: p.fuel ?? pricing.fuel,
        insurance: p.insurance ?? pricing.insurance,
        promo: p.promoPct ? ((p.promoPct / 100) * (p.subtotal ?? (p.base ?? 0) + (p.fuel ?? 0) + (p.insurance ?? 0))) : pricing.promo,
        subtotal: p.subtotal ?? pricing.subtotal,
        total: p.total ?? pricing.total,
        currency: p.currency,
      }
    }
    return { ...pricing, currency }
  }, [shipment, pricing, currency])

  useEffect(() => {
    const number = searchParams.get("number")
    if (number) {
      setTrackingNumber(number)
      setShowResults(true)
    }
  }, [searchParams])

  useEffect(() => {
    async function fetchShipment() {
      if (!showResults || !trackingNumber.trim()) return
      try {
        setLoading(true)
        setNotFound(false)
        setShipment(null)
        const res = await fetch(`/api/shipments/lookup?trackingNumber=${encodeURIComponent(trackingNumber)}`, { cache: "no-store" })
        if (res.status === 404) {
          setNotFound(true)
          return
        }
        if (!res.ok) throw new Error("Failed to fetch tracking info")
        const data = await res.json()
        setShipment(data.shipment)
      } catch (e) {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchShipment()
  }, [showResults, trackingNumber])

  const handleTrack = () => {
    if (trackingNumber.trim()) {
      setShowResults(true)
    }
  }

  return (
    <main id="main-content" role="main" className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 animate-in fade-in-50">
      {/* Navigation */}
      <nav role="navigation" aria-label="Primary" className="border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Package className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Swiftify Logistics</span>
          </Link>
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-gray-600 hover:text-blue-600 transition-colors">
              Home
            </Link>
            <Link href="/dashboard" className="text-gray-600 hover:text-blue-600 transition-colors">
              Dashboard
            </Link>
            <Button variant="outline" onClick={() => setSignInOpen(true)}>Sign In</Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Track Your Package</h1>
          <p className="text-lg text-gray-600">Enter your tracking number to get real-time updates on your shipment</p>
        </motion.div>

        {/* Tracking Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-md mx-auto mb-12"
        >
          <Card className="shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter tracking number (e.g., SW123456789)"
                  value={trackingNumber}
                  onChange={(e: any) => setTrackingNumber(e.target.value)}
                  className="flex-1 h-12 text-lg"
                  onKeyPress={(e: any) => e.key === "Enter" && handleTrack()}
                  aria-label="Tracking number"
                />
                <Button onClick={handleTrack} size="lg" className="px-6">
                  <Search className="w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tracking Results */}
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto animate-in fade-in-50 slide-in-from-bottom-2"
          >
            {loading && (
              <Card className="mb-8 shadow-lg">
                <CardHeader>
                  <CardTitle>Loading tracking details...</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Please wait while we fetch the latest updates.</p>
                </CardContent>
              </Card>
            )}
            {notFound && !loading && (
              <Card className="mb-8 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-6 h-6 text-red-600" />
                    Tracking Number Not Found
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">We couldn't find any shipment with tracking number <span className="font-semibold">{trackingNumber}</span>.</p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button onClick={() => setSupportOpen(true)}>Contact Support</Button>
                    <Link href="/">
                      <Button variant="outline" className="bg-transparent">Go to Home</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
            {/* Package Info */}
            {!loading && !notFound && (
            <Card className="mb-8 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-6 h-6 text-blue-600" />
                  Package Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Tracking Number</p>
                    <p className="font-semibold text-lg">{shipment?.trackingNumber || trackingNumber || "SW123456789"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Status</p>
                    <Badge className="bg-blue-100 text-blue-800">{shipment?.status || "In Transit"}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">From</p>
                    <p className="font-medium">{shipment?.fromCity || "New York, NY 10001"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">To</p>
                    <p className="font-medium">{shipment?.toCity || "Los Angeles, CA 90210"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Service Type</p>
                    <p className="font-medium">{shipment?.service || "Express Delivery"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Expected Delivery</p>
                    <p className="font-medium text-green-600">{shipment?.expectedDelivery || "Jan 17, 2025 by 12:00 PM"}</p>
                  </div>
                </div>

                {/* Pricing Section */}
                {/* <div className="mt-8">
                  <div className="relative overflow-hidden rounded-xl border shadow group">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-50 via-white to-emerald-50 opacity-90" />
                    <div className="relative p-6 md:p-8">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                          <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                            <DollarSign className="w-3 h-3" /> Transparent Pricing ({shipment?.pricing?.currency || currency})
                          </div>
                          <div className="mt-3 flex items-end gap-3">
                            <p className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                              {formatMoney(displayedPricing.total)}
                            </p>
                            {displayedPricing.promoPct > 0 && (
                              <span className="inline-flex items-center gap-1 text-sm text-green-600 font-semibold">
                                <Percent className="w-4 h-4" /> {displayedPricing.promoPct}% promo applied
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">Estimated shipping cost</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="rounded-lg bg-white/70 p-3 border">
                            <p className="text-gray-500">Distance</p>
                            <p className="font-semibold">{displayedPricing.distance.toLocaleString()} mi</p>
                          </div>
                          <div className="rounded-lg bg-white/70 p-3 border">
                            <p className="text-gray-500">Weight</p>
                            <p className="font-semibold">{shipment?.weightKg ?? displayedPricing.weight} kg</p>
                          </div>
                          <div className="rounded-lg bg-white/70 p-3 border">
                            <p className="text-gray-500">Fuel Surcharge</p>
                            <p className="font-semibold">{displayedPricing.fuelSurchargePct}%</p>
                          </div>
                          <div className="rounded-lg bg-white/70 p-3 border">
                            <p className="text-gray-500">Insurance</p>
                            <p className="font-semibold">{formatMoney(displayedPricing.insurance)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 grid md:grid-cols-3 gap-4">
                        <div className="col-span-2">
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Base</span>
                            <span className="font-medium text-gray-800">{formatMoney(displayedPricing.base)}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Fuel</span>
                            <span className="font-medium text-gray-800">{formatMoney(displayedPricing.fuel)}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Insurance</span>
                            <span className="font-medium text-gray-800">{formatMoney(displayedPricing.insurance)}</span>
                          </div>
                          {displayedPricing.promoPct > 0 && (
                            <div className="flex items-center justify-between text-sm text-green-600">
                              <span>Promo ({displayedPricing.promoPct}%)</span>
                              <span className="font-semibold">- {formatMoney(displayedPricing.promo)}</span>
                            </div>
                          )}
                          <div className="mt-2 flex items-center justify-between text-base">
                            <span className="font-semibold">Total</span>
                            <span className="font-extrabold text-gray-900">{formatMoney(displayedPricing.total)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button className="w-full">
                            <CreditCard className="w-4 h-4 mr-2" /> Pay Now
                          </Button>
                          <Button variant="outline" className="w-full bg-transparent">
                            <TrendingUp className="w-4 h-4 mr-2" /> Lock Today’s Rate
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div> */}
              </CardContent>
            </Card>
            )}

            {/* Delivery Timeline */}
            {!loading && !notFound && (
            <Card className="mb-8 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-6 h-6 text-blue-600" />
                  Delivery Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {(shipment?.steps?.length ? shipment.steps : trackingSteps).map((step: any, index: number) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="flex items-start gap-4"
                    >
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                          step.status === "completed"
                            ? "bg-green-100 text-green-600"
                            : step.status === "active"
                              ? "bg-blue-100 text-blue-600"
                              : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3
                            className={`font-semibold ${
                              step.status === "completed"
                                ? "text-green-600"
                                : step.status === "active"
                                  ? "text-blue-600"
                                  : "text-gray-400"
                            }`}
                          >
                            {step.title}
                          </h3>
                          {step.status === "completed" && <CheckCircle className="w-4 h-4 text-green-600" />}
                          {step.status === "active" && (
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mb-1">{step.description}</p>
                        <p className="text-xs text-gray-500">{step.timestamp}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
            )}

            {/* Map Section */}
            {/* {!loading && !notFound && (
            <Card className="shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-blue-600" />
                  Package Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg h-64 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                    <p className="text-lg font-semibold text-gray-700 mb-2">Currently in Chicago, IL</p>
                    <p className="text-gray-600">Interactive map coming soon</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            )} */}
          </motion.div>
        )}

        {!showResults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center text-gray-500"
          >
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>Enter a tracking number to see your package details</p>
          </motion.div>
        )}
      </div>
      {/* Sign In Modal */}
      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign in to Swiftify Logistics</DialogTitle>
            <DialogDescription>Access your dashboard and manage shipments.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <Input type="email" placeholder="Email (e.g., name@companyemail.com)" />
            <Input type="password" placeholder="Password" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignInOpen(false)} className="bg-transparent">Cancel</Button>
            <Button onClick={() => setSignInOpen(false)}>Sign In</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contact Support Dialog */}
      <ContactSupportDialog
        open={supportOpen}
        onOpenChange={setSupportOpen}
        preset={{ subject: `Tracking not found: ${trackingNumber}`, message: `Hello Swiftify support, I tried tracking ${trackingNumber} but it was not found. Please help.` }}
      />
    </main>
  )
}
