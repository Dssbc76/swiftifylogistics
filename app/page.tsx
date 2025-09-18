"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Search, Shield, Clock, Star, ArrowRight, Package, MapPin, Zap, Phone, Mail, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
import type React from "react"
import { useFormSubmit } from "@/hooks/use-form-submit"

const features = [
  {
    icon: MapPin,
    title: "Real-time Tracking",
    description: "Track your packages in real-time with GPS precision and live updates every step of the way.",
  },
  {
    icon: Clock,
    title: "On-Time Delivery",
    description: "99.5% on-time delivery rate with guaranteed delivery windows and proactive notifications.",
  },
  {
    icon: Shield,
    title: "Secure Shipping",
    description: "End-to-end security with insurance coverage and tamper-proof packaging solutions.",
  },
]

const testimonials = [
  {
    name: "Sarah Johnson",
    company: "TechCorp Inc.",
    content:
      "Swiftify Logistics has transformed our shipping operations. The real-time tracking gives us complete visibility.",
    rating: 5,
  },
  {
    name: "Michael Chen",
    company: "Global Retail",
    content: "Exceptional service and reliability. Our customers love the detailed tracking updates.",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    company: "Snapchat Inc",
    content: "Fast, secure, and affordable. Perfect for our growing e-commerce business.",
    rating: 5,
  },
]

export default function LandingPage() {
  const [trackingNumber, setTrackingNumber] = useState("")
  const [openRegister, setOpenRegister] = useState(false)
  const [openSupport, setOpenSupport] = useState(false)
  // Register modal fields
  const [fullName, setFullName] = useState("")
  const [company, setCompany] = useState("")
  const [phone, setPhone] = useState("")
  const [workEmail, setWorkEmail] = useState("")
  const { isSubmitting: registering, submit: submitRegister } = useFormSubmit({ formName: "Create Swiftify Account" })
  // Support modal fields
  const [supportName, setSupportName] = useState("")
  const [supportEmail, setSupportEmail] = useState("")
  const [supportSubject, setSupportSubject] = useState("")
  const [supportMessage, setSupportMessage] = useState("")
  const { isSubmitting: sendingSupport, submit: submitSupport } = useFormSubmit({ formName: "Contact Support" })
  const pricingRef = useRef<HTMLDivElement | null>(null)

  const handleTrack = () => {
    if (trackingNumber.trim()) {
      window.location.href = `/track?number=${trackingNumber}`
    }
  }

  async function handleRegister() {
    await submitRegister({
      fullName,
      company,
      phone,
      email: workEmail, // ensure user receives confirmation
    })
    // Reset and close modal on success
    setFullName("")
    setCompany("")
    setPhone("")
    setWorkEmail("")
    setOpenRegister(false)
  }

  async function handleSupportSubmit() {
    await submitSupport({
      name: supportName,
      email: supportEmail,
      subject: supportSubject,
      message: supportMessage,
    })
    setSupportName("")
    setSupportEmail("")
    setSupportSubject("")
    setSupportMessage("")
    setOpenSupport(false)
  }

  return (
    <main id="main-content" role="main" className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 animate-in fade-in-50">
      {/* Navigation */}
      <nav role="navigation" aria-label="Primary" className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Swiftify Logistics</span>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/track" className="text-gray-600 hover:text-blue-600 transition-colors">
              Track
            </Link>
            <Link href="/login"><Button variant="outline">Sign In</Button></Link>
            <Button onClick={() => setOpenRegister(true)}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 opacity-30"
            animate={{
              background: [
                "radial-gradient(circle at 20% 50%, #3b82f6 0%, transparent 50%)",
                "radial-gradient(circle at 80% 20%, #8b5cf6 0%, transparent 50%)",
                "radial-gradient(circle at 40% 80%, #06b6d4 0%, transparent 50%)",
                "radial-gradient(circle at 20% 50%, #3b82f6 0%, transparent 50%)",
              ],
            }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
                <Zap className="w-3 h-3 mr-1" />
                Trusted by 10,000+ businesses worldwide
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                Ship Smarter,
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  {" "}
                  Deliver Faster
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Experience next-generation logistics with real-time tracking, guaranteed delivery times, and
                enterprise-grade security.
              </p>
            </motion.div>

            {/* Tracking Input */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="max-w-md mx-auto mb-8"
            >
              <div className="flex gap-2">
                <Input
                  placeholder="Enter tracking number..."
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button size="lg" className="px-8 py-3 text-lg" onClick={() => setOpenRegister(true)}>
                Start Shipping
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="px-8 py-3 text-lg bg-transparent"
                onClick={() => pricingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                View Pricing
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Swiftify Logistics?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built for modern businesses that demand reliability, speed, and transparency in their shipping operations.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Fleet & Operations Gallery */}
      <section className="py-20 bg-gradient-to-br from-white to-blue-50/40">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Fleet & Operations</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Modern trucks, optimized routes, and 24/7 monitoring keep your deliveries on time.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[ 
              'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?q=80&w=1600&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=1600&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop',
              '/img1.jpg',
              '/img2.jpg',
              '/img3.jpg',
            ].map((src, i) => (
              <motion.div
                key={src}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                viewport={{ once: true }}
                className="group overflow-hidden rounded-xl shadow hover:shadow-lg transition-all duration-300 bg-white"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={src} alt="Swiftify logistics operations"
                       className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section ref={pricingRef} className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Transparent Pricing</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Simple plans that scale with your shipping needs.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[ 
              { name: 'Starter', price: 'Free', desc: 'Pay as you ship', features: ['Up to 50 shipments/mo', 'Basic tracking', 'Email support'] },
              { name: 'Growth', price: '$49/mo', desc: 'For growing teams', features: ['Up to 1,000 shipments/mo', 'Advanced tracking & alerts', 'Priority support'] },
              { name: 'Enterprise', price: 'Custom', desc: 'Tailored solutions', features: ['Unlimited shipments', 'SLA & white-glove onboarding', 'Dedicated manager'] },
            ].map((plan, idx) => (
              <motion.div key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className={`h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 ${idx === 1 ? 'ring-2 ring-blue-600' : ''}`}>
                  <CardContent className="p-8">
                    <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                    <p className="text-3xl font-bold mt-2 text-gray-900">{plan.price}</p>
                    <p className="text-gray-600 mt-2">{plan.desc}</p>
                    <ul className="mt-6 space-y-2 text-gray-700">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button className="mt-6 w-full" variant={idx === 1 ? 'default' : 'outline'} onClick={() => setOpenRegister(true)}>
                      {idx === 2 ? 'Contact Sales' : 'Get Started'}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Trusted by Industry Leaders</h2>
            <p className="text-xl text-gray-600">See what our customers say about their shipping experience</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-6 italic">"{testimonial.content}"</p>
                    <div>
                      <p className="font-semibold text-gray-900">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.company}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Transform Your Shipping?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of businesses already using Swiftify Logistics for their shipping needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" className="px-8 py-3 text-lg" onClick={() => setOpenRegister(true)}>
                Register Now
              </Button>
              <Link href="/track">
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 py-3 text-lg border-white text-white hover:bg-white hover:text-blue-600 bg-transparent"
                >
                  Track Package
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Package className="h-6 w-6 text-blue-400" />
                <span className="text-xl font-bold">Swiftify Logistics</span>
              </div>
              <p className="text-gray-400">Next-generation logistics solutions for modern businesses.</p>
              <div className="mt-4 space-y-1 text-gray-400 text-sm">
                <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> +1 (763) 900-4725</p>
                <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> accrul.onc@gmail.com	</p>
                <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> support@swiftifylogistics.online</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Services</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Express Delivery</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>International Shipping</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Freight Services</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Supply Chain</button></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/track" className="hover:text-white">Track Package</Link></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Help Center</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Contact Us</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>API Documentation</button></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>About Us</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Careers</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Press</button></li>
                <li><button className="hover:text-white" onClick={() => setOpenSupport(true)}>Partners</button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Swiftify Logistics. All rights reserved.</p>
          </div>
        </div>
      </footer>

      

      {/* Register Modal */}
      <Dialog open={openRegister} onOpenChange={setOpenRegister}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create your Swiftify account</DialogTitle>
            <DialogDescription>Start shipping in minutes. We’ll reach out to verify your business.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Full Name"
              value={fullName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
              disabled={registering}
            />
            <Input
              placeholder="Company"
              value={company}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompany(e.target.value)}
              disabled={registering}
            />
            <Input
              placeholder="Phone (e.g., +1 (763) 900-4725)"
              value={phone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
              disabled={registering}
            />
            <Input
              placeholder="Work Email"
              type="email"
              value={workEmail}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWorkEmail(e.target.value)}
              disabled={registering}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => !registering && setOpenRegister(false)} className="bg-transparent" disabled={registering}>Cancel</Button>
            <Button onClick={handleRegister} disabled={registering}>
              {registering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {registering ? "Submitting..." : "Request Onboarding"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Support Modal */}
      <Dialog open={openSupport} onOpenChange={setOpenSupport}>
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
            <Input
              placeholder="Your Name"
              value={supportName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSupportName(e.target.value)}
              disabled={sendingSupport}
            />
            <Input
              placeholder="Your Email"
              type="email"
              value={supportEmail}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSupportEmail(e.target.value)}
              disabled={sendingSupport}
            />
            <Input
              placeholder="Subject"
              value={supportSubject}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSupportSubject(e.target.value)}
              disabled={sendingSupport}
            />
            <Textarea
              placeholder="How can we help?"
              value={supportMessage}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSupportMessage(e.target.value)}
              disabled={sendingSupport}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => !sendingSupport && setOpenSupport(false)} className="bg-transparent" disabled={sendingSupport}>Close</Button>
            <Button onClick={handleSupportSubmit} disabled={sendingSupport}>
              {sendingSupport && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {sendingSupport ? "Sending..." : "Send"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
