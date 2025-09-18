"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Package, Loader2, Mail, Lock, Eye, EyeClosed, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || "Failed to sign in")
      }
      toast({ title: "Signed in", description: "Welcome back" })
      const params = new URLSearchParams(window.location.search)
      const dest = params.get("from") || "/dashboard"
      window.location.href = dest
    } catch (err: any) {
      toast({ title: "Sign in failed", description: err?.message || "Invalid credentials", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      {/* Animated background blobs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl"
        animate={{ y: [0, 20, -10, 0], x: [0, 10, -5, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-300/30 blur-3xl"
        animate={{ y: [0, -15, 10, 0], x: [0, -10, 5, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Nav */}
      <motion.nav
        role="navigation"
        aria-label="Primary"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-30 border-b bg-white/70 backdrop-blur-xl"
      >
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/" className="group flex items-center gap-2">
            <Package className="h-7 w-7 text-indigo-600 transition-transform group-hover:scale-110" />
            <span className="text-xl font-extrabold tracking-tight text-gray-900">Swiftify Logistics</span>
          </Link>
          <div className="hidden sm:flex items-center gap-3">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition">Home</Link>
            <Link href="/about" className="text-sm text-gray-600 hover:text-gray-900 transition">About</Link>
            <Link href="/contact" className="text-sm text-gray-600 hover:text-gray-900 transition">Contact</Link>
          </div>
        </div>
      </motion.nav>

      {/* Main content */}
      <div className="container mx-auto grid min-h-[calc(100dvh-4rem)] place-items-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2"
        >
          {/* Left: Marketing / copy */}
          <div className="order-2 md:order-1">
            <motion.h1
              className="mb-3 text-3xl font-black leading-tight tracking-tight text-gray-900 md:text-4xl"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Welcome back, Admin
            </motion.h1>
            <motion.p
              className="mb-6 max-w-prose text-base text-gray-600 md:text-lg"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Manage shipments, track fleets, and approve operations securely from your dashboard.
            </motion.p>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: "Secure Access", text: "Enterprise-grade auth & audit." },
                { icon: Loader2, title: "Real-time", text: "Live updates & analytics." },
              ].map(({ icon: Icon, title, text }, i) => (
                <motion.div
                  key={title}
                  className="flex items-start gap-3 rounded-2xl border bg-white/70 p-4 shadow-sm backdrop-blur-xl"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 * i }}
                >
                  <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-600" />
                  <div>
                    <p className="font-semibold text-gray-900">{title}</p>
                    <p className="text-sm text-gray-600">{text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Auth card */}
          <motion.div
            className="order-1 md:order-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <Card className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border-white/50 bg-white/80 shadow-xl backdrop-blur-xl">
              {/* Decorative shine */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute -top-24 right-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-200/40 blur-3xl"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              />

              <CardHeader className="relative z-10 space-y-1">
                <CardTitle className="text-center text-2xl font-extrabold tracking-tight text-gray-900">
                  Admin Sign In
                </CardTitle>
                <p className="text-center text-sm text-gray-600">Only authorized credentials can access the console.</p>
              </CardHeader>
              <CardContent className="relative z-10">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-gray-700">Email</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="admin@swiftify.ng"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-9"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-gray-700">Password</Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-9 pr-10"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                      >
                        {showPassword ? <EyeClosed className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      Remember me
                    </label>
                    <Link href="#" className="text-sm font-medium text-indigo-600 hover:underline">Forgot password?</Link>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full overflow-hidden rounded-xl bg-indigo-600 text-white shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-70"
                  >
                    {/* Button gloss */}
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition group-hover:translate-x-full" />
                    {loading ? (
                      <span className="inline-flex items-center justify-center">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in…
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center">Sign In</span>
                    )}
                  </Button>
                </form>

                <p className="mt-3 text-center text-xs text-gray-500">By signing in you agree to our Terms & Privacy.</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom wave divider */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 w-full text-indigo-100"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path fill="currentColor" d="M0,64L80,48C160,32,320,0,480,5.3C640,11,800,53,960,80C1120,107,1280,117,1360,122.7L1440,128L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z" />
      </svg>
    </div>
  )
}
