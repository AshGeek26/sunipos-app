import type { MobileProvider } from "@/types/transaction";
import { PREFIX_TO_PROVIDER } from "@/constants/providers";

export const PHONE_REGEX = /^0(2[0-7]|5[0-79])\d{7}$/;
export const GHANA_CARD_REGEX = /^GHA-\d{9}-\d$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

export function isValidGhanaCard(card: string): boolean {
  return GHANA_CARD_REGEX.test(card);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

export function detectProvider(phone: string): MobileProvider | null {
  if (phone.length < 3) return null;
  const prefix = phone.slice(0, 3);
  return PREFIX_TO_PROVIDER[prefix] ?? null;
}
