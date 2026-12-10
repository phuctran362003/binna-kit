/**
 * Sample pasted from an old accounting export: TCVN3 headers and data,
 * messy spacing, mixed date formats and phone numbers.
 */
export const SAMPLE_CLEAN_TSV = [
  "Hä vµ tªn\t§iÖn tho¹i\tM· sè thuÕ\tNgµy sinh\t§Þa chØ",
  "  NguyÔn ThÞ H-¬ng  \t0912-345-678\t0101 234 567\t1990-05-12\tHµ Néi",
  "trÇn v¨n an\t+84 912 345 999\t0101234567001\t12.5.90\tTP. Hå ChÝ Minh",
  "",
  "lª   thÞ    mai\t84-912-345-999\t0101.234.567-001\t8/3/2024\t§µ N½ng",
  "PH¹M §øC LONG\t0912345678\t0101234567\t2024/3/8\tH¶i Phßng",
].join("\n");

export const SAMPLE_CLEAN_HEADERS = [
  "Họ và tên",
  "Điện thoại",
  "Mã số thuế",
  "Ngày sinh",
  "Địa chỉ",
];
