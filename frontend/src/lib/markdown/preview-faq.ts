export type MarkdownPreviewFaqItem = {
  question: string;
  answer: string;
};

export const MARKDOWN_PREVIEW_FAQ: MarkdownPreviewFaqItem[] = [
  {
    question: "Nội dung Markdown tôi dán vào có bị gửi lên máy chủ không?",
    answer:
      "Không. Toàn bộ việc đọc nội dung, dàn trang và hiển thị xem trước diễn ra ngay trong trình duyệt trên máy bạn. BinnaKit không có chức năng tải nội dung lên máy chủ, không lưu lịch sử và không yêu cầu đăng ký tài khoản.",
  },
  {
    question: "Công cụ nhận những cách nhập nào?",
    answer:
      "Bạn có thể dán trực tiếp nội dung Markdown vào khung nhập (Ctrl + V) hoặc kéo thả file .md, .markdown, .txt từ máy. File lớn hơn 5 MB có thể làm trình duyệt chậm nên công cụ sẽ nhắc bạn chia nhỏ trước.",
  },
  {
    question: "Những cú pháp Markdown nào được hiển thị?",
    answer:
      "Công cụ hiển thị tiêu đề các cấp, chữ in đậm, in nghiêng, gạch ngang, danh sách dấu đầu dòng và danh sách đánh số, danh sách việc cần làm, trích dẫn, bảng kiểu GitHub, khối mã có nút copy, đường kẻ ngang và liên kết web an toàn. Hình ảnh từ mạng chỉ hiện nhãn mô tả vì công cụ không tải nội dung từ bên ngoài.",
  },
  {
    question: "Có xem được mã nguồn Markdown kèm số dòng không?",
    answer:
      "Có. Bạn chuyển sang tab “Mã Markdown” để xem đúng nội dung gốc kèm số dòng, tiện đối chiếu khi sửa cú pháp hoặc copy sang Notion, Obsidian, GitHub.",
  },
  {
    question: "Mục lục và thống kê hoạt động thế nào?",
    answer:
      "Khi nội dung có tiêu đề, công cụ tự dựng mục lục bên cạnh để bạn bấm và cuộn nhanh tới từng mục. Phía trên bản xem trước có thống kê số từ, số ký tự, thời gian đọc ước tính, số tiêu đề, danh sách, khối mã, bảng và liên kết.",
  },
  {
    question: "Tôi có thể sửa nội dung rồi xem lại ngay không?",
    answer:
      "Có. Bản xem trước tự cập nhật sau khi bạn ngừng gõ hoặc dán, nên bạn có thể sửa lỗi cú pháp và thấy kết quả ngay mà không cần bấm thêm nút nào.",
  },
  {
    question: "Công cụ này khác gì công cụ chuyển Word & PDF sang Markdown?",
    answer:
      "Công cụ chuyển đổi dùng để tạo file .md từ Word hoặc PDF. Còn công cụ này dùng để xem trước nội dung Markdown có sẵn: bạn dán mã hoặc mở file .md để kiểm tra bố cục trước khi đưa lên GitHub, Notion, Obsidian hay trang wiki nội bộ.",
  },
];
