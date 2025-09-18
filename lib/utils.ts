import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Currency helpers
export type Currency = "USD" | "EUR" | "GBP" | "NGN"

export const CURRENCY_KEY = "swiftify_currency"

export function getCurrency(defaultCurrency: Currency = "USD"): Currency {
  if (typeof window === "undefined") return defaultCurrency
  const stored = window.localStorage.getItem(CURRENCY_KEY) as Currency | null
  return stored ?? defaultCurrency
}

export function setCurrency(currency: Currency) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(CURRENCY_KEY, currency)
}

export function formatMoney(amount: number, currency?: Currency): string {
  const curr = currency ?? getCurrency()
  // Map local preference to ISO currency codes
  const iso = curr
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: iso, maximumFractionDigits: 2 }).format(
      amount,
    )
  } catch {
    // Fallback: prepend symbol
    const symbolMap: Record<Currency, string> = { USD: "$", EUR: "€", GBP: "£", NGN: "₦" }
    const symbol = symbolMap[curr] ?? "$"
    return `${symbol}${amount.toFixed(2)}`
  }
}
