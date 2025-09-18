// Utility to render a professional HTML email for generic form submissions

export type FormFields = Record<string, unknown>;

function escapeHtml(value: unknown): string {
  const str = String(value ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function rowsFromFields(fields: FormFields): string {
  return Object.entries(fields)
    .map(([key, val]) => {
      const label = escapeHtml(key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
      const value = escapeHtml(
        typeof val === "object" ? JSON.stringify(val, null, 2) : String(val ?? "")
      );
      return `
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;color:#111;font-weight:600;vertical-align:top;white-space:nowrap;">${label}</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;color:#333;">${value || '<span style="color:#999;">—</span>'}</td>
        </tr>`;
    })
    .join("");
}

export function renderFormSubmissionEmail(params: {
  formName?: string;
  fields: FormFields;
  branding?: {
    appName?: string;
    logoUrl?: string; // absolute URL to a logo, optional
    accent?: string; // hex color like #2563eb
  };
}): string {
  const { formName = "Website Form Submission", fields, branding } = params;
  const appName = branding?.appName ?? "Logistics App";
  const accent = branding?.accent ?? "#2563eb"; // Tailwind blue-600
  const logoUrl = branding?.logoUrl;

  const submittedAt = new Date().toLocaleString();

  return `
<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <title>${escapeHtml(formName)}</title>
  <style>
    /* Mobile-friendly base */
    body { margin:0; padding:0; background:#f6f7fb; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial, "Apple Color Emoji", "Segoe UI Emoji"; }
    a { color: ${accent}; text-decoration: none; }
  </style>
</head>
<body>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f7fb;padding:24px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:720px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background:${accent};padding:20px 24px;">
              <table width="100%" style="color:#fff;">
                <tr>
                  <td style="font-size:18px;font-weight:700;">
                    ${logoUrl ? `<img src="${logoUrl}" alt="${escapeHtml(appName)}" style="height:28px;vertical-align:middle;">` : escapeHtml(appName)}
                  </td>
                  <td style="text-align:right;font-size:14px;opacity:0.9;">${escapeHtml(submittedAt)}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 24px 8px;">
              <h1 style="margin:0 0 8px;font-size:20px;line-height:1.4;color:#111;">${escapeHtml(formName)}</h1>
              <p style="margin:0 0 16px;color:#374151;">A new submission has been received. See the details below.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 16px 8px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border-spacing:0;">
                <tbody>
                  ${rowsFromFields(fields)}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px 24px;color:#6b7280;font-size:12px;border-top:1px solid #f1f5f9;">
              <div>You're receiving this email because this address is configured to receive website form submissions.</div>
              <div style="margin-top:4px;">Form: <strong>${escapeHtml(formName)}</strong></div>
            </td>
          </tr>
        </table>
        <div style="color:#9ca3af;font-size:12px;margin-top:12px;">${escapeHtml(appName)} • ${escapeHtml(new Date().getFullYear())}</div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderUserConfirmationEmail(params: {
  formName?: string;
  fields: FormFields;
  branding?: {
    appName?: string;
    logoUrl?: string;
    accent?: string;
  };
}): string {
  const { formName = "We received your submission", fields, branding } = params;
  const appName = branding?.appName ?? "Logistics App";
  const accent = branding?.accent ?? "#2563eb";
  const logoUrl = branding?.logoUrl;
  const submittedAt = new Date().toLocaleString();

  return `
<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <title>${escapeHtml(formName)}</title>
  <style>
    body { margin:0; padding:0; background:#f6f7fb; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial, "Apple Color Emoji", "Segoe UI Emoji"; }
    a { color: ${accent}; text-decoration: none; }
  </style>
</head>
<body>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f7fb;padding:24px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:720px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background:${accent};padding:20px 24px;">
              <table width="100%" style="color:#fff;">
                <tr>
                  <td style="font-size:18px;font-weight:700;">
                    ${logoUrl ? `<img src="${logoUrl}" alt="${escapeHtml(appName)}" style="height:28px;vertical-align:middle;">` : escapeHtml(appName)}
                  </td>
                  <td style="text-align:right;font-size:14px;opacity:0.9;">${escapeHtml(submittedAt)}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 24px 8px;">
              <h1 style="margin:0 0 8px;font-size:20px;line-height:1.4;color:#111;">Thank you for your submission</h1>
              <p style="margin:0 0 8px;color:#374151;">We've received your request and will get back to you shortly.</p>
              <p style="margin:0 0 16px;color:#4b5563;">Below is a copy of what you submitted.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 16px 8px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border-spacing:0;">
                <tbody>
                  ${rowsFromFields(fields)}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px 24px;color:#6b7280;font-size:12px;border-top:1px solid #f1f5f9;">
              <div>If you didn’t make this request, please ignore this email.</div>
            </td>
          </tr>
        </table>
        <div style="color:#9ca3af;font-size:12px;margin-top:12px;">${escapeHtml(appName)} • ${escapeHtml(new Date().getFullYear())}</div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
