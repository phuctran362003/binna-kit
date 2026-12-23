export const MAX_MARKDOWN_PREVIEW_BYTES = 5 * 1024 * 1024;

const SUPPORTED_EXTENSIONS = ["md", "markdown", "mdx", "txt"];

export function isMarkdownPreviewFile(fileName: string): boolean {
  const clean = fileName.trim().toLowerCase();
  const lastDot = clean.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === clean.length - 1) return false;
  return SUPPORTED_EXTENSIONS.includes(clean.slice(lastDot + 1));
}

/** Returns a friendly Vietnamese reason when the file cannot be previewed, or null when it can. */
export function markdownPreviewFileError(fileName: string, size: number): string | null {
  if (!isMarkdownPreviewFile(fileName)) {
    return `File “${fileName}” không phải file Markdown. BinnaKit nhận file .md, .markdown hoặc .txt chứa nội dung Markdown; bạn kiểm tra lại giúp mình nhé.`;
  }
  if (size > MAX_MARKDOWN_PREVIEW_BYTES) {
    return `File “${fileName}” lớn hơn 5 MB nên có thể làm trình duyệt chậm. Bạn chia nhỏ nội dung rồi thử lại nhé.`;
  }
  return null;
}

export const SAMPLE_MARKDOWN_PREVIEW = `# Quy trình nộp hồ sơ quyết toán thuế

> Tài liệu nội bộ dành cho kế toán doanh nghiệp — cập nhật tháng 12/2026.

## 1. Chuẩn bị hồ sơ

Trước khi nộp, bạn kiểm tra các loại **chứng từ bắt buộc** dưới đây. Có thể xem thêm tại [Cổng thông tin thuế](https://www.gdt.gov.vn).

- [x] Tờ khai quyết toán thuế TNDN (mẫu 03/TNDN)
- [x] Báo cáo tài chính năm đã ký
- [ ] Biên bản kiểm kê hàng tồn kho

## 2. Thời hạn nộp

| Loại hồ sơ | Thời hạn | Ghi chú |
| --- | :---: | --- |
| Quyết toán TNDN | 31/03 | Năm dương lịch |
| Quyết toán TNCN | 31/03 | Cá nhân cư trú |

## 3. Kiểm tra nhanh trên máy

\`\`\`bash
ls -la ho-so-quyet-toan/
\`\`\`

1. Đối chiếu số liệu với *sổ cái*.
2. Ký số và nộp trên cổng điện tử.

---

Mọi thắc mắc, bạn gọi số **1900 0000** hoặc gửi email cho phòng kế toán.
`;
