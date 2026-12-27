// Resend por HTTP, sin dependencias. El enlace lleva un token: nunca se registra fuera del modo local.
export async function sendPasswordEmail(email: string, link: string) {
  const key = process.env.EMAIL_API_KEY;
  if (!key) {
    console.log(`[correo local] Crea la contraseña de ${email}: ${link}`);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: email,
      subject: "Activa tu cuenta de Tómalo.pe",
      text: `Crea tu contraseña para activar la cuenta:\n\n${link}\n\nEl enlace vence en una hora. Si no lo pediste, ignora este correo.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) console.error(`[correo] Resend respondió HTTP ${response.status}.`);
}
