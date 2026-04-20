export function pesewasToGhs(pesewas: number): string {
  return (pesewas / 100).toFixed(2);
}

export function ghsToPesewas(ghs: number): number {
  return Math.round(ghs * 100);
}

export function formatCurrency(pesewas: number): string {
  return `GHS ${pesewasToGhs(pesewas)}`;
}

export function formatPhone(phone: string): string {
  if (phone.length === 10) {
    return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`;
  }
  return phone;
}

export function maskPhone(phone: string): string {
  if (phone.length >= 7) {
    return `${phone.slice(0, 3)} *** ${phone.slice(-3)}`;
  }
  return phone;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-GH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatReference(ref: string): string {
  return ref.length > 20 ? `${ref.slice(0, 10)}...${ref.slice(-8)}` : ref;
}

export function formatFailureReason(reason: string | null | undefined): string {
  if (!reason) {
    return "The payment was not completed. The provider did not confirm whether the client cancelled, the prompt failed to appear, or the request expired.";
  }

  const normalized = reason
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lower = normalized.toLowerCase();

  if (lower.includes("insufficient")) return "Insufficient funds.";
  if (lower.includes("incorrect pin")) {
    return "The client entered an incorrect PIN.";
  }
  if (lower.includes("invalid otp")) {
    return "The one-time password entered for the client was invalid.";
  }
  if (lower.includes("otp could not be completed")) {
    return "The OTP step was not completed successfully.";
  }
  if (lower.includes("payment request was not found on the provider")) {
    return "The provider could not confirm this payment request. The prompt may not have reached the customer.";
  }
  if (lower.includes("timed out") || lower.includes("timeout")) {
    return "No confirmation was received before timeout. The client may have cancelled, ignored the prompt, or never received it.";
  }
  if (lower.includes("not completed") || lower.includes("declined")) {
    return "The client did not complete the payment.";
  }
  if (lower.includes("transaction reference not found")) {
    return "This payment request could not be confirmed by the provider.";
  }
  if (lower.includes("abandoned")) {
    return "The client did not complete the payment. The prompt may have been cancelled, dismissed, or not acted on.";
  }
  if (lower.includes("charge initiation failed")) {
    return "The payment request could not be started successfully.";
  }

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function formatClientActionMessage(
  raw: string | null | undefined,
  requiresOtp: boolean,
): string {
  const text = raw?.trim();
  if (!text) {
    return requiresOtp
      ? "Ask your client to complete the confirmation on their phone, then enter the OTP here when it arrives."
      : "Waiting for provider confirmation. Ask your client to check their phone and approve the payment prompt.";
  }

  const lower = text.toLowerCase();

  if (lower.includes("please enter otp") || lower.includes("enter otp")) {
    return "Ask your client to enter the one-time password sent to their phone, then continue the payment.";
  }

  if (lower.includes("please enter the pin") || lower.includes("enter your pin") || lower.includes("send_pin")) {
    return "Ask your client to enter their mobile money PIN on their phone to continue the payment.";
  }

  if (lower.includes("approve")) {
    return "Ask your client to approve the payment prompt on their phone.";
  }

  if (lower.includes("processing transaction")) {
    return "The request is being processed. Ask your client to keep their phone nearby and complete any prompt that appears.";
  }

  return requiresOtp
    ? `Ask your client to complete this step on their phone: ${text}`
    : text;
}

export function formatGhanaCard(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (digits.length <= 3) return digits.length > 0 ? `GHA-${digits}` : "";
  if (digits.length <= 12) return `GHA-${digits.slice(0, 9)}${digits.length > 9 ? `-${digits.slice(9)}` : ""}`;
  return `GHA-${digits.slice(0, 9)}-${digits.slice(9, 10)}`;
}
