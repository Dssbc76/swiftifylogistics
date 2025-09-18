export type SubmitFormOptions = {
  formName?: string;
  fields: Record<string, unknown>;
};

export async function submitForm(options: SubmitFormOptions) {
  const res = await fetch("/api/form/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(options),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || `Failed to submit form (${res.status})`);
  }
  return res.json();
}
