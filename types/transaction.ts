export type TransactionStatus = "pending" | "success" | "failed";
export type MobileProvider = "mtn" | "vod" | "atl";

export interface Transaction {
  id: string;
  merchantId: string;
  staffId: string | null;
  paystackReference: string;
  amountPesewas: number;
  currency: string;
  channel: string | null;
  provider: MobileProvider | null;
  status: TransactionStatus;
  failureReason: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  customerName: string | null;
  paystackFeesPesewas: number | null;
  platformFeesPesewas: number | null;
  merchantSettlementPesewas: number | null;
  paidAt: string | null;
  createdAt: string;
}

export interface TransactionSummary {
  period: "today" | "week" | "month" | "all";
  transactionCount: number;
  successCount: number;
  pendingCount: number;
  failedCount: number;
  totalAmountPesewas: number;
  totalFeesPesewas: number;
  totalSettlementPesewas: number;
}

export interface ChargeRequest {
  amountGhs: number;
  customerPhone: string;
  provider: MobileProvider;
  customerName?: string;
}

export interface ChargeResult {
  transactionId: string;
  reference: string;
  status: string;
  displayText: string;
  requiresOtp: boolean;
}

export interface SubmitOtpRequest {
  txnId: string;
  otp: string;
}
