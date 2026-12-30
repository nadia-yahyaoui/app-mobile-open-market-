export interface EmailPayload {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  try {
    const baseUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:8081";

    const response = await fetch(`${baseUrl}/api/send-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      console.error("Erreur envoi email:", err);
      return false;
    }

    return true;
  } catch (e) {
    console.error("Erreur envoi email:", e);
    return false;
  }
}

// Les builders restent identiques
export function buildBlockedEmail(name: string, reason: string): EmailPayload {
  return {
    to: "",
    subject: "Votre compte Open Market a été bloqué",
    text: `Bonjour ${name},\n\nVotre compte a été bloqué. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildUnblockedEmail(
  name: string,
  reason: string,
): EmailPayload {
  return {
    to: "",
    subject: "Votre compte Open Market a été réactivé",
    text: `Bonjour ${name},\n\nVotre compte a été réactivé. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildDeletedEmail(name: string, reason: string): EmailPayload {
  return {
    to: "",
    subject: "Votre compte Open Market a été supprimé",
    text: `Bonjour ${name},\n\nVotre compte a été supprimé définitivement. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildBusinessPageBlockedEmail(
  businessName: string,
  reason: string,
): EmailPayload {
  return {
    to: "",
    subject: "Votre page business a été bloquée",
    text: `Bonjour,\n\nVotre page « ${businessName} » a été bloquée. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildBusinessPageUnblockedEmail(
  businessName: string,
  reason: string,
): EmailPayload {
  return {
    to: "",
    subject: "Votre page business a été réactivée",
    text: `Bonjour,\n\nVotre page « ${businessName} » a été réactivée. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildBusinessPageDeletedEmail(
  businessName: string,
  reason: string,
): EmailPayload {
  return {
    to: "",
    subject: "Votre page business a été supprimée",
    text: `Bonjour,\n\nVotre page « ${businessName} » a été supprimée. Raison : ${reason}\n\nCordialement,\nL'équipe Open Market`,
  };
}

export function buildClaimDecisionEmail(
  name: string,
  accepted: boolean,
  reason?: string,
): EmailPayload {
  return {
    to: "",
    subject: accepted
      ? "Votre réclamation a été acceptée"
      : "Votre réclamation a été refusée",
    text: `Bonjour ${name},\n\nVotre réclamation a été ${
      accepted ? "acceptée" : "refusée"
    }.${reason ? `\nRaison : ${reason}` : ""}\n\nCordialement,\nL'équipe Open Market`,
  };
}
