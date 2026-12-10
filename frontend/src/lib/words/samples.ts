/** Realistic amounts used by the "Dùng thử dữ liệu mẫu" button. */
export const SAMPLE_AMOUNTS = [
  1250000, 8500000, 12500000, 2450000, 999000, 1000000, 15750000,
];

export const SAMPLE_AMOUNT_TEXT = SAMPLE_AMOUNTS.map((amount) =>
  amount.toLocaleString("vi-VN"),
).join("\n");
