import type { CurrencyCode } from "./currencies";

export type CurrencySample = {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
  label: string;
};

/** Realistic office situations used by the "Dùng thử" buttons. */
export const CURRENCY_SAMPLES: CurrencySample[] = [
  { amount: 1000, from: "USD", to: "VND", label: "1.000 USD → VNĐ" },
  { amount: 500, from: "EUR", to: "VND", label: "500 EUR → VNĐ" },
  { amount: 25000000, from: "VND", to: "USD", label: "25.000.000 VNĐ → USD" },
  { amount: 150000, from: "JPY", to: "VND", label: "150.000 JPY → VNĐ" },
  { amount: 9380339786, from: "VND", to: "USD", label: "9.380.339.786 VNĐ → USD" },
];
