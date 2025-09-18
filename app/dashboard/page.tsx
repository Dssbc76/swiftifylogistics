"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Package, Truck, Clock, CheckCircle, ArrowLeft, Plus, Download, Filter, Loader2, Pencil, Trash2, Eye } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import type React from "react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getCurrency, setCurrency as setCurrencyPref, type Currency } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"

// Stats will be derived from live data

type Shipment = {
  _id: string
  trackingNumber: string
  recipientName?: string
  toCity?: string
  status?: string
  service?: string
  createdAt?: string
}

type TrackingStep = {
  title: string
  description: string
  status: "pending" | "active" | "completed"
  timestamp: string
  location: string
}

export default function DashboardPage() {
  const [openNewShipment, setOpenNewShipment] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [loadingTable, setLoadingTable] = useState(true)
  const [rows, setRows] = useState<Shipment[]>([])
  const [loggingOut, setLoggingOut] = useState(false)
  const [senderName, setSenderName] = useState("")
  const [recipientName, setRecipientName] = useState("")
  const [fromCity, setFromCity] = useState("")
  const [toCity, setToCity] = useState("")
  const [phone, setPhone] = useState("")
  const [weight, setWeight] = useState("")
  const [email, setEmail] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")
  const [service, setService] = useState("Express")
  const [status, setStatus] = useState("In Transit")
  const [expectedDelivery, setExpectedDelivery] = useState("")
  const [isDraft, setIsDraft] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [steps, setSteps] = useState<TrackingStep[]>([])
  // Client-side validation message buckets
  const [createMessages, setCreateMessages] = useState<string[]>([])
  const [editMessages, setEditMessages] = useState<string[]>([])
  const [currency, setCurrency] = useState<Currency>("USD")
  const { toast } = useToast()
  const router = useRouter()

  // Derive overview stats from DB rows
  const derivedStats = useMemo(() => {
    const total = rows.length
    const delivered = rows.filter(r => (r.status || "").toLowerCase().includes("deliver")).length
    const pending = rows.filter(r => (r.status || "").toLowerCase().includes("pending")).length
    const active = Math.max(0, total - delivered) // treat non-delivered as active
    return [
      { title: "Active Shipments", value: String(active), icon: Truck, color: "text-blue-600 bg-blue-100" },
      { title: "Delivered", value: String(delivered), icon: CheckCircle, color: "text-green-600 bg-green-100" },
      { title: "Pending Pickups", value: String(pending), icon: Clock, color: "text-orange-600 bg-orange-100" },
      { title: "Total Packages", value: String(total), icon: Package, color: "text-purple-600 bg-purple-100" },
    ]
  }, [rows])

  useEffect(() => {
    setCurrency(getCurrency())
  }, [])

  async function fetchRows() {
    try {
      setLoadingTable(true)
      const res = await fetch("/api/shipments", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to load shipments")
      const data = await res.json()
      setRows(data.shipments || [])
    } catch (e: any) {
      toast({ title: "Failed to load", description: e?.message || "Try again.", variant: "destructive" })
    } finally {
      setLoadingTable(false)
    }
  }


  // Client-side validation to match server requirements
  function validateCreate(): string | null {
    const msgs: string[] = []
    if (!trackingNumber.trim()) msgs.push("Tracking number is required")
    if (!senderName.trim()) msgs.push("Sender name is required")
    if (!recipientName.trim()) msgs.push("Recipient name is required")
    if (!fromCity.trim()) msgs.push("From city is required")
    if (!toCity.trim()) msgs.push("To city is required")
    if (!phone.trim()) msgs.push("Phone is required")
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msgs.push("Valid email is required")
    if (!weight.trim() || isNaN(Number(weight))) msgs.push("Weight (kg) is required and must be a number")
    if (!service.trim()) msgs.push("Service is required")
    if (!status.trim()) msgs.push("Status is required")
    if (!expectedDelivery.trim()) msgs.push("Expected Delivery is required")
    if (!steps.length) msgs.push("Add at least one delivery step")
    steps.forEach((s, i) => {
      if (!s.title.trim() || !s.description.trim() || !s.timestamp.trim() || !s.location.trim()) msgs.push(`Step ${i + 1}: title, description, timestamp and location are required`)
    })
    setCreateMessages(msgs)
    return msgs.length ? msgs[0] : null
  }

  function validateUpdate(): string | null {
    const msgs: string[] = []
    if (!recipientName.trim()) msgs.push("Recipient name is required")
    if (!toCity.trim()) msgs.push("To city is required")
    if (!status.trim()) msgs.push("Status is required")
    if (!service.trim()) msgs.push("Service is required")
    if (!steps.length) msgs.push("Add at least one delivery step")
    steps.forEach((s, i) => {
      if (!s.title.trim() || !s.description.trim() || !s.timestamp.trim() || !s.location.trim()) msgs.push(`Step ${i + 1}: title, description, timestamp and location are required`)
    })
    setEditMessages(msgs)
    return msgs.length ? msgs[0] : null
  }

  useEffect(() => {
    fetchRows()
  }, [])
  async function handleLogout() {
    try {
      setLoggingOut(true)
      await fetch("/api/logout", { method: "POST" })
      router.replace("/login")
    } catch (err: any) {
      toast({ title: "Failed to logout", description: err?.message || "Try again.", variant: "destructive" })
    } finally {
      setLoggingOut(false)
    }
  }
  async function resetForm() {
    setSenderName("")
    setRecipientName("")
    setFromCity("")
    setToCity("")
    setPhone("")
    setWeight("")
    setEmail("")
    setTrackingNumber("")
    setService("Express")
    setStatus("In Transit")
    setExpectedDelivery("")
    setIsDraft(false)
    setEditingId(null)
    setSteps([])
  }

  async function handleCreate() {
    try {
      const validationError = validateCreate()
      if (validationError) {
        toast({ title: "Missing required data", description: validationError, variant: "destructive" })
        return
      }
      setCreating(true)
      const res = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackingNumber,
          senderName,
          recipientName,
          fromCity,
          toCity,
          phone,
          email,
          weightKg: Number(weight),
          service,
          status,
          expectedDelivery,
          isDraft,
          steps,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create")
      toast({ title: "Shipment created", description: "The shipment has been saved." })
      setOpenNewShipment(false)
      resetForm()
      await fetchRows()
    } catch (err: any) {
      toast({ title: "Failed to create shipment", description: err?.message || "Please try again.", variant: "destructive" })
    } finally {
      setCreating(false)
    }
  }

  async function handleEdit(row: Shipment) {
    try {
      setSaving(true)
      setEditingId(row._id)
      setTrackingNumber(row.trackingNumber)
      setRecipientName(row.recipientName || "")
      setToCity(row.toCity || "")
      setStatus(row.status || "")
      setService(row.service || "")
      // fetch full shipment for steps and pricing
      const res = await fetch(`/api/shipments/${row._id}`, { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        const s = data.shipment
        setSenderName(s.senderName || "")
        setFromCity(s.fromCity || "")
        setPhone(s.phone || "")
        setEmail(s.email || "")
        setWeight(s.weightKg != null ? String(s.weightKg) : "")
        setExpectedDelivery(s.expectedDelivery || "")
        setIsDraft(Boolean(s.isDraft))
        setSteps(Array.isArray(s.steps) ? s.steps.map((st: any) => ({
          title: st.title || "",
          description: st.description || "",
          status: st.status || "pending",
          timestamp: st.timestamp || "",
          location: st.location || "",
        })) : [])
        // Pricing removed from admin flow
      }
      setOpenEdit(true)
    } catch (e: any) {
      toast({ title: "Failed to load shipment", description: e?.message || "Try again.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdate() {
    if (!editingId) return
    try {
      const validationError = validateUpdate()
      if (validationError) {
        toast({ title: "Missing required data", description: validationError, variant: "destructive" })
        return
      }
      setSaving(true)
      const res = await fetch(`/api/shipments/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          toCity,
          status,
          service,
          steps,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "Failed to update")
      toast({ title: "Shipment updated" })
      setOpenEdit(false)
      resetForm()
      await fetchRows()
    } catch (e: any) {
      toast({ title: "Failed to update", description: e?.message || "Try again.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      setDeletingId(id)
      const res = await fetch(`/api/shipments/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error((await res.json()).error || "Failed to delete")
      toast({ title: "Shipment deleted" })
      await fetchRows()
    } catch (e: any) {
      toast({ title: "Failed to delete", description: e?.message || "Try again.", variant: "destructive" })
    } finally {
      setDeletingId(null)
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
            <Link href="/track" className="text-gray-600 hover:text-blue-600 transition-colors">
              Track
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Currency</span>
              <div className="w-32">
                <Select
                  value={currency}
                  onValueChange={(val: Currency) => {
                    setCurrency(val)
                    setCurrencyPref(val)
                    toast({ title: "Currency updated", description: `Prices will display in ${val}.` })
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD — $</SelectItem>
                    <SelectItem value="EUR">EUR — €</SelectItem>
                    <SelectItem value="GBP">GBP — £</SelectItem>
                    <SelectItem value="NGN">NGN — ₦</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() =>
                toast({ title: "Profile", description: "Profile settings are coming soon." })
              }
            >
              Profile
            </Button>
            <Button variant="destructive" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loggingOut ? "Signing out..." : "Logout"}
            </Button>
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
          className="flex flex-col md:flex-row md:items-center md:justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-lg text-gray-600">Welcome back! Here's an overview of your shipments.</p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
            <Button className="flex items-center gap-2" onClick={() => { setCreateMessages([]); setOpenNewShipment(true) }}>
              <Plus className="w-4 h-4" />
              New Shipment
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in-50 slide-in-from-bottom-2">
          {derivedStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className=""
            >
              <Card className="shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Shipments Table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Card className="shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <CardTitle className="flex items-center gap-2 mb-4 md:mb-0">
                  <Package className="w-6 h-6 text-blue-600" />
                  Recent Shipments
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 bg-transparent"
                    onClick={() => toast({ title: "Filter", description: "Filter panel is coming soon." })}
                  >
                    <Filter className="w-4 h-4" />
                    Filter
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 bg-transparent"
                    onClick={() => toast({ title: "Export started", description: "Generating CSV report..." })}
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tracking Number</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingTable && (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <div className="flex items-center gap-2 text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading shipments...</div>
                        </TableCell>
                      </TableRow>
                    )}
                    {!loadingTable && rows.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <div className="text-gray-500">No shipments yet. Create your first shipment.</div>
                        </TableCell>
                      </TableRow>
                    )}
                    {!loadingTable && rows.map((shipment, index) => (
                      <motion.tr
                        key={shipment._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="font-medium">
                          <Link href={`/track?number=${shipment.trackingNumber}`} className="text-blue-600 hover:text-blue-800">
                            {shipment.trackingNumber}
                          </Link>
                        </TableCell>
                        <TableCell>{shipment.recipientName || "-"}</TableCell>
                        <TableCell>{shipment.toCity || "-"}</TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-800">{shipment.status || "-"}</Badge>
                        </TableCell>
                        <TableCell>{shipment.createdAt ? new Date(shipment.createdAt).toLocaleDateString() : "-"}</TableCell>
                        <TableCell>{shipment.service || "-"}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Link href={`/track?number=${shipment.trackingNumber}`}>
                              <Button variant="ghost" size="sm" title="Preview on Track">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(shipment)} title="Edit">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(shipment._id)} disabled={deletingId === shipment._id} title="Delete">
                              {deletingId === shipment._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-8"
        >
          <Card className="shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center gap-2 bg-transparent"
                  onClick={() => setOpenNewShipment(true)}
                >
                  <Plus className="w-5 h-5" />
                  Create Shipment
                </Button>
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center gap-2 bg-transparent"
                  onClick={() => toast({ title: "Report export", description: "Preparing your reports..." })}
                >
                  <Download className="w-5 h-5" />
                  Download Reports
                </Button>
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center gap-2 bg-transparent"
                  onClick={() => toast({ title: "Bulk import", description: "Bulk import is coming soon." })}
                >
                  <Package className="w-5 h-5" />
                  Bulk Import
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* New Shipment Modal */}
      <Dialog open={openNewShipment} onOpenChange={setOpenNewShipment}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Shipment</DialogTitle>
            <DialogDescription>Enter basic details to create a new shipment.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              placeholder="Tracking Number (e.g., SW123456789)"
              aria-label="Tracking number"
              value={trackingNumber}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTrackingNumber(e.target.value)}
              disabled={creating}
              className="md:col-span-2"
            />
            <Input
              placeholder="Sender Name"
              aria-label="Sender name"
              value={senderName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSenderName(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Recipient Name"
              aria-label="Recipient name"
              value={recipientName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRecipientName(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="From City"
              aria-label="From city"
              value={fromCity}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFromCity(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="To City"
              aria-label="To city"
              value={toCity}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setToCity(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Phone (e.g., +1 (763) 900-4725)"
              aria-label="Phone number"
              value={phone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Weight (kg)"
              aria-label="Package weight in kilograms"
              value={weight}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWeight(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Service (e.g., Express)"
              aria-label="Service"
              value={service}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setService(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Status (e.g., In Transit)"
              aria-label="Status"
              value={status}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStatus(e.target.value)}
              disabled={creating}
            />
            <Input
              placeholder="Email address"
              aria-label="Email address"
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              disabled={creating}
              className="md:col-span-2"
            />
            <Input
              placeholder="Expected Delivery (e.g., Jan 17, 2025 by 12:00 PM)"
              aria-label="Expected Delivery"
              value={expectedDelivery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExpectedDelivery(e.target.value)}
              disabled={creating}
              className="md:col-span-2"
            />
            <div className="flex items-center gap-2 md:col-span-2">
              <Checkbox id="draft" checked={isDraft} onCheckedChange={(v: any) => setIsDraft(Boolean(v))} />
              <label htmlFor="draft" className="text-sm text-gray-700">Save as draft</label>
            </div>
            {/* Timeline Steps Editor */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Delivery Timeline Steps</h4>
                <Button type="button" variant="outline" className="bg-transparent" onClick={() => setSteps((s) => [...s, { title: "", description: "", status: "pending", timestamp: new Date().toLocaleString(), location: "" }])}>
                  Add Step
                </Button>
              </div>
              <div className="space-y-3">
                {steps.map((step, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 border rounded-md p-3">
                    <Input className="md:col-span-3" placeholder="Title" value={step.title} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, title: v } : st))
                    }} disabled={creating} />
                    <Input className="md:col-span-4" placeholder="Description" value={step.description} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, description: v } : st))
                    }} disabled={creating} />
                    <Select value={step.status} onValueChange={(v: any) => setSteps((s) => s.map((st, i) => i === idx ? { ...st, status: v } as TrackingStep : st))}>
                      <SelectTrigger className="md:col-span-2"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input className="md:col-span-2" placeholder="Timestamp" value={step.timestamp} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, timestamp: v } : st))
                    }} disabled={creating} />
                    <Input className="md:col-span-3" placeholder="Location" value={step.location} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, location: v } : st))
                    }} disabled={creating} />
                    <div className="md:col-span-1 flex items-center justify-end">
                      <Button type="button" variant="ghost" className="text-red-600" onClick={() => setSteps((s) => s.filter((_, i) => i !== idx))}>Remove</Button>
                    </div>
                  </div>
                ))}
                {steps.length === 0 && <p className="text-sm text-gray-500">No steps added yet.</p>}
              </div>
            </div>
            
            {createMessages.length > 0 && (
              <div className="md:col-span-2">
                <Alert variant="destructive">
                  <AlertTitle>Fix the following issues</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-5 space-y-1">
                      {createMessages.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => !creating && setOpenNewShipment(false)} className="bg-transparent" disabled={creating}>Cancel</Button>
            <Button variant="outline" onClick={() => setPreviewOpen(true)} className="bg-transparent" disabled={creating}>
              <Eye className="mr-2 h-4 w-4" /> Preview
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {creating ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Shipment Modal */}
      <Dialog open={openEdit} onOpenChange={(v) => { setEditMessages([]); setOpenEdit(v) }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Shipment</DialogTitle>
            <DialogDescription>Update shipment details.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input placeholder="Tracking Number" value={trackingNumber} disabled />
            <Input placeholder="Recipient Name" value={recipientName} onChange={(e: any) => setRecipientName(e.target.value)} disabled={saving} />
            <Input placeholder="To City" value={toCity} onChange={(e: any) => setToCity(e.target.value)} disabled={saving} />
            <Input placeholder="Status" value={status} onChange={(e: any) => setStatus(e.target.value)} disabled={saving} />
            <Input placeholder="Service" value={service} onChange={(e: any) => setService(e.target.value)} disabled={saving} />
            {/* Steps editor in edit modal */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Delivery Timeline Steps</h4>
                <Button type="button" variant="outline" className="bg-transparent" onClick={() => setSteps((s) => [...s, { title: "", description: "", status: "pending", timestamp: new Date().toLocaleString(), location: "" }])}>
                  Add Step
                </Button>
              </div>
              <div className="space-y-3">
                {steps.map((step, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 border rounded-md p-3">
                    <Input className="md:col-span-3" placeholder="Title" value={step.title} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, title: v } : st))
                    }} disabled={saving} />
                    <Input className="md:col-span-4" placeholder="Description" value={step.description} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, description: v } : st))
                    }} disabled={saving} />
                    <Select value={step.status} onValueChange={(v: any) => setSteps((s) => s.map((st, i) => i === idx ? { ...st, status: v } as TrackingStep : st))}>
                      <SelectTrigger className="md:col-span-2"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input className="md:col-span-2" placeholder="Timestamp" value={step.timestamp} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, timestamp: v } : st))
                    }} disabled={saving} />
                    <Input className="md:col-span-3" placeholder="Location" value={step.location} onChange={(e: any) => {
                      const v = e.target.value; setSteps((s) => s.map((st, i) => i === idx ? { ...st, location: v } : st))
                    }} disabled={saving} />
                    <div className="md:col-span-1 flex items-center justify-end">
                      <Button type="button" variant="ghost" className="text-red-600" onClick={() => setSteps((s) => s.filter((_, i) => i !== idx))}>Remove</Button>
                    </div>
                  </div>
                ))}
                {steps.length === 0 && <p className="text-sm text-gray-500">No steps added yet.</p>}
              </div>
            </div>
            {editMessages.length > 0 && (
              <div className="md:col-span-2">
                <Alert variant="destructive">
                  <AlertTitle>Fix the following issues</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-5 space-y-1">
                      {editMessages.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => !saving && setOpenEdit(false)} className="bg-transparent" disabled={saving}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Shipment Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Preview Shipment</DialogTitle>
            <DialogDescription>How it will appear on the Track page.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div><span className="font-medium">Tracking:</span> {trackingNumber || "—"}</div>
            <div><span className="font-medium">From:</span> {fromCity || "—"}</div>
            <div><span className="font-medium">To:</span> {toCity || "—"}</div>
            <div><span className="font-medium">Recipient:</span> {recipientName || "—"}</div>
            <div><span className="font-medium">Status:</span> {status || "—"}</div>
            <div><span className="font-medium">Service:</span> {service || "—"}</div>
            <div><span className="font-medium">Expected Delivery:</span> {expectedDelivery || "—"}</div>
            <div className="mt-3">
              <div className="font-semibold mb-1">Delivery Timeline</div>
              <ol className="list-decimal pl-5 space-y-1">
                {steps.length ? steps.map((s, i) => (
                  <li key={i} className="text-sm text-gray-700">
                    <span className="font-medium">{s.title}</span> — {s.description} [{s.status}] @ {s.timestamp}
                  </li>
                )) : <li className="text-sm text-gray-500">No steps added</li>}
              </ol>
            </div>
            
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)} className="bg-transparent">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
