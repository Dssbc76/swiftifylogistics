import { NextResponse } from "next/server";
import { resend } from "@/lib/email/resend";
import { renderFormSubmissionEmail, renderUserConfirmationEmail } from "@/lib/email/templates";

const DEFAULT_TO = process.env.RESEND_TO || "accrul.onc@gmail.com";
const DEFAULT_FROM = process.env.RESEND_FROM || "Logistics App <no-reply@swiftifylogistics.online>";

function isJsonRequest(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  return contentType.includes("application/json");
}

async function parseBody(req: Request): Promise<{
  formName?: string;
  fields: Record<string, unknown>;
}> {
  if (isJsonRequest(req)) {
    const data = await req.json().catch(() => ({}));
    const { formName, fields, ...rest } = data || {};
    const collected: Record<string, unknown> = {
      ...(typeof fields === "object" && fields ? fields : {}),
      ...rest,
    };
    return { formName, fields: collected };
  }

  // Support form-data (from <form> submissions)
  const formData = await req.formData();
  const collected: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    collected[key] = value;
  }
  const formName = (collected["formName"] as string) || (collected["_formName"] as string);
  return { formName, fields: collected };
}

export async function POST(req: Request) {
  try {
    const { formName, fields } = await parseBody(req);

    const userEmail = String(
      (fields?.email as string) || (fields?.Email as string) || (fields?.userEmail as string) || ""
    ).trim();

    // Admin notification (to owner)
    const adminHtml = renderFormSubmissionEmail({
      formName: formName || "Website Form Submission",
      fields,
      branding: {
        appName: "Swiftify Logistics",
        accent: "#0ea5e9", // sky-500
      },
    });

    const subject = `${formName || "Website Form Submission"} — New Submission`;

    // Optional user confirmation
    const userHtml = userEmail
      ? renderUserConfirmationEmail({
          formName: formName ? `${formName} — Confirmation` : undefined,
          fields,
          branding: { appName: "Swiftify Logistics", accent: "#0ea5e9" },
        })
      : null;

    const [adminResult, userResult] = await Promise.all([
      resend.emails.send({
        to: DEFAULT_TO,
        from: DEFAULT_FROM,
        subject,
        html: adminHtml,
        replyTo: userEmail || undefined,
      }),
      userHtml
        ? resend.emails.send({
            to: userEmail,
            from: DEFAULT_FROM,
            subject: formName ? `${formName} — We received your submission` : "We received your submission",
            html: userHtml,
            replyTo: DEFAULT_TO,
          })
        : Promise.resolve({}),
    ]);

    const adminError = (adminResult as any)?.error;
    const userError = (userResult as any)?.error;

    if (adminError) {
      console.error("[email] Resend admin email error:", adminError);
      return NextResponse.json(
        { ok: false, error: "Failed to send notification email." },
        { status: 500 }
      );
    }

    if (userError) {
      console.warn("[email] Resend user confirmation email error:", userError);
      // Do not fail the request if the user confirmation fails
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/form/submit] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected server error." },
      { status: 500 }
    );
  }
}
