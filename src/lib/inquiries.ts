export async function submitInquiry(kind: "demo" | "contact", fields: object) {
  const response = await fetch("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, fields }),
  });
  if (response.status !== 202 || (await response.json()).accepted !== true) {
    throw new Error("La demande n'a pas été transmise.");
  }
}

export function inquiryEmail(subject: string, lines: string[]) {
  return `mailto:contact@tooani.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
