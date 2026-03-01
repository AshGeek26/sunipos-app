import type { MobileProvider } from "@/types/transaction";

export interface ProviderInfo {
  id: MobileProvider;
  name: string;
  color: string;
  prefixes: string[];
}

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "mtn",
    name: "MTN",
    color: "#FFCB05",
    prefixes: ["024", "025", "053", "054", "055", "059"],
  },
  {
    id: "vod",
    name: "Vodafone",
    color: "#E60000",
    prefixes: ["020", "050"],
  },
  {
    id: "atl",
    name: "AirtelTigo",
    color: "#E40046",
    prefixes: ["026", "027", "056", "057"],
  },
];

export const PREFIX_TO_PROVIDER: Record<string, MobileProvider> = {};
for (const p of PROVIDERS) {
  for (const prefix of p.prefixes) {
    PREFIX_TO_PROVIDER[prefix] = p.id;
  }
}
