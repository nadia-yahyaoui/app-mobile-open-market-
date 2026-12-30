export async function POST(request: Request) {
  try {
    const { to, subject, text, html } = await request.json();

    if (!to || !subject) {
      return Response.json(
        { error: "Les champs 'to' et 'subject' sont requis" },
        { status: 400 },
      );
    }

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER;

    if (!apiKey || !senderEmail) {
      console.error("BREVO_API_KEY ou BREVO_SENDER manquant dans .env");
      return Response.json(
        { error: "Configuration email manquante" },
        { status: 500 },
      );
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Open Market", email: senderEmail },
        to: [{ email: to }],
        subject,
        textContent: text || "",
        htmlContent: html || undefined,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Brevo API error:", response.status, errText);
      return Response.json(
        { error: "Échec de l'envoi", detail: errText },
        { status: 500 },
      );
    }

    const data = await response.json();
    return Response.json({ success: true, messageId: data.messageId });
  } catch (e: any) {
    console.error("Erreur API send-email:", e);
    return Response.json(
      { error: e.message || "Erreur inconnue" },
      { status: 500 },
    );
  }
}
