// lib/email/resend.ts
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  // Avoid throwing at import time in serverless; log a helpful message instead.
  console.warn(
    "[email] RESEND_API_KEY not set. Emails will fail until you configure it in .env.local"
  );
}

export const resend = new Resend(apiKey);
