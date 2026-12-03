const forms = {
  contact: {
    title: "Message de contact",
    required: ["name", "email", "message"],
    fields: { name: "Nom", email: "E-mail", phone: "Téléphone", message: "Message" },
  },
  demo: {
    title: "Demande de démonstration",
    required: ["firstName", "lastName", "email", "phone", "company"],
    fields: {
      firstName: "Prénom", lastName: "Nom", email: "E-mail", phone: "Téléphone",
      company: "Entreprise", employees: "Effectif", sector: "Secteur", needs: "Besoins",
    },
  },
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ accepted: false });
  }

  const { kind, fields } = req.body ?? {};
  const form = Object.hasOwn(forms, kind) ? forms[kind] : null;
  if (!form || typeof fields !== "object" || fields === null) {
    return res.status(400).json({ accepted: false });
  }

  const values = {};
  for (const field of Object.keys(form.fields)) {
    const value = fields[field] ?? "";
    const limit = field === "message" || field === "needs" ? 3000 : 254;
    if (typeof value !== "string" || value.length > limit) {
      return res.status(400).json({ accepted: false });
    }
    values[field] = value.trim();
  }
  if (form.required.some((field) => !values[field]) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return res.status(400).json({ accepted: false });
  }

  const { RESEND_API_KEY, NOORMARKET_MAIL_FROM, NOORMARKET_MAIL_TO } = process.env;
  if (!RESEND_API_KEY || !NOORMARKET_MAIL_FROM || !NOORMARKET_MAIL_TO) {
    return res.status(503).json({ accepted: false });
  }

  try {
    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: NOORMARKET_MAIL_FROM,
        to: [NOORMARKET_MAIL_TO],
        reply_to: values.email,
        subject: `Noormarket — ${form.title}`,
        text: Object.entries(form.fields).map(([field, label]) => `${label}: ${values[field]}`).join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (delivery.ok) return res.status(202).json({ accepted: true });
  } catch {
    return res.status(502).json({ accepted: false });
  }
  return res.status(502).json({ accepted: false });
}
