export interface BankInfo {
  code: string;
  name: string;
  type: "mobile_money" | "bank";
}

export const MOMO_PROVIDERS: BankInfo[] = [
  { code: "MTN", name: "MTN Mobile Money", type: "mobile_money" },
  { code: "VOD", name: "Telecel Cash", type: "mobile_money" },
  { code: "ATL", name: "AirtelTigo Money", type: "mobile_money" },
];

export const GHANA_BANKS: BankInfo[] = [
  { code: "040100", name: "GCB Bank", type: "bank" },
  { code: "130100", name: "Ecobank Ghana", type: "bank" },
  { code: "080100", name: "Agricultural Development Bank", type: "bank" },
  { code: "200100", name: "FBNBank Ghana", type: "bank" },
  { code: "330100", name: "First National Bank", type: "bank" },
  { code: "230100", name: "Guaranty Trust Bank (Ghana)", type: "bank" },
  { code: "140100", name: "CalBank", type: "bank" },
  { code: "020100", name: "Standard Chartered Bank", type: "bank" },
  { code: "030100", name: "Absa Bank Ghana", type: "bank" },
  { code: "190100", name: "Stanbic Bank Ghana", type: "bank" },
  { code: "120100", name: "Zenith Bank Ghana", type: "bank" },
  { code: "060100", name: "United Bank for Africa (Ghana)", type: "bank" },
  { code: "180100", name: "Prudential Bank", type: "bank" },
  { code: "110100", name: "Republic Bank Ghana", type: "bank" },
  { code: "210100", name: "Bank of Africa Ghana", type: "bank" },
  { code: "240100", name: "Fidelity Bank Ghana", type: "bank" },
  { code: "280100", name: "Access Bank Ghana", type: "bank" },
  { code: "090100", name: "Societe Generale Ghana", type: "bank" },
  { code: "100100", name: "Universal Merchant Bank", type: "bank" },
  { code: "050100", name: "National Investment Bank", type: "bank" },
  { code: "340100", name: "Consolidated Bank Ghana", type: "bank" },
  { code: "360100", name: "OmniBSIC Bank", type: "bank" },
  { code: "070101", name: "ARB Apex Bank", type: "bank" },
  { code: "170100", name: "First Atlantic Bank", type: "bank" },
];

export const ALL_SETTLEMENT_OPTIONS: BankInfo[] = [
  ...MOMO_PROVIDERS,
  ...GHANA_BANKS,
];
