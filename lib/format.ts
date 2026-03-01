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

export function formatGhanaCard(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (digits.length <= 3) return digits.length > 0 ? `GHA-${digits}` : "";
  if (digits.length <= 12) return `GHA-${digits.slice(0, 9)}${digits.length > 9 ? `-${digits.slice(9)}` : ""}`;
  return `GHA-${digits.slice(0, 9)}-${digits.slice(9, 10)}`;
}
