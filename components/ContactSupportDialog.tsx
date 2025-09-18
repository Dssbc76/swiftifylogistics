"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Phone, Mail, Loader2 } from "lucide-react"
import { useFormSubmit } from "@/hooks/use-form-submit"

export function ContactSupportDialog({ open, onOpenChange, preset }: { open: boolean; onOpenChange: (v: boolean) => void; preset?: { subject?: string; message?: string } }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [subject, setSubject] = useState(preset?.subject || "")
  const [message, setMessage] = useState(preset?.message || "")
  const { isSubmitting, submit } = useFormSubmit({ formName: "Contact Support" })

  async function handleSubmit() {
    await submit({ name, email, subject, message })
    setName("")
    setEmail("")
    setSubject("")
    setMessage("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Contact Support</DialogTitle>
          <DialogDescription>We typically respond within 1 business hour.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 text-sm text-gray-600">
          <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> +1 (763) 900-4725</p>
          <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> accrul.onc@gmail.com	</p>
          <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> support@swiftifylogistics.online</p>
        </div>
        <div className="space-y-3 mt-2">
          <Input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} />
          <Input placeholder="Your Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} />
          <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} disabled={isSubmitting} />
          <Textarea placeholder="How can we help?" value={message} onChange={(e) => setMessage(e.target.value)} disabled={isSubmitting} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => !isSubmitting && onOpenChange(false)} className="bg-transparent" disabled={isSubmitting}>Close</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Sending..." : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
