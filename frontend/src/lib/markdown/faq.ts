export type MarkdownFaqItem = {
  question: string;
  answer: string;
};

export const MARKDOWN_FAQ: MarkdownFaqItem[] = [
  {
    question: "File Word và PDF của tôi có bị gửi lên máy chủ không?",
    answer:
      "Không. Toàn bộ việc đọc file, bóc chữ và tạo nội dung Markdown diễn ra ngay trong trình duyệt trên máy bạn. BinnaKit không có chức năng tải file lên máy chủ, không lưu lịch sử và không yêu cầu đăng ký tài khoản.",
  },
  {
    question: "Công cụ nhận những định dạng file nào?",
    answer:
      "Công cụ nhận file Word định dạng .docx và file PDF. Bạn có thể kéo thả nhiều file cùng lúc hoặc một file nén .zip chứa các file .docx, .pdf. File Word đời cũ (.doc) chưa hỗ trợ: bạn mở bằng Word rồi chọn Lưu thành .docx là dùng được ngay.",
  },
  {
    question: "Vì sao PDF của tôi chuyển ra không có chữ?",
    answer:
      "PDF dạng bản scan hoặc ảnh chụp chỉ chứa hình ảnh, không có lớp chữ để đọc, nên công cụ sẽ báo rõ và bỏ qua file đó. Bạn cần chạy OCR cho file trước, hoặc dùng bản PDF gốc xuất từ phần mềm soạn thảo.",
  },
  {
    question: "Tiêu đề, in đậm, in nghiêng, danh sách và bảng có được giữ lại không?",
    answer:
      "Với file .docx, công cụ giữ tiêu đề (Heading 1–6, Title), chữ in đậm, in nghiêng, gạch ngang, danh sách dấu đầu dòng, danh sách đánh số, bảng dạng bảng Markdown và liên kết web. Với PDF, công cụ nhận diện tiêu đề theo cỡ chữ, danh sách và đoạn văn; bảng phức tạp trong PDF có thể bị trải thành dòng chữ nên bạn nên kiểm tra lại.",
  },
  {
    question: "Nhiều file thì tải về thế nào?",
    answer:
      "Mỗi file chuyển đổi xong sẽ có nút tải riêng dạng .md. Khi có từ hai file trở lên, công cụ có thêm nút tải tất cả thành một file .zip để bạn mang đi đâu cũng tiện. Bạn cũng có thể bấm Copy để dán nội dung Markdown vào Notion, Obsidian hoặc bất kỳ trình soạn thảo nào.",
  },
  {
    question: "File bị lỗi hoặc không phải Word/PDF thì sao?",
    answer:
      "BinnaKit bỏ qua file lỗi hoặc không đúng định dạng, hiện tên file kèm lý do bằng tiếng Việt, còn các file hợp lệ trong cùng lượt vẫn được chuyển bình thường. Bạn không cần tải lại từ đầu.",
  },
  {
    question: "Có xem trước nội dung Markdown trước khi tải không?",
    answer:
      "Có. Sau khi chuyển đổi, công cụ hiển thị bản xem trước đã dàn trang với tiêu đề, chữ đậm/nghiêng, danh sách, bảng và khối mã; kèm mục lục bấm để cuộn nhanh tới từng mục, thống kê số từ, số ký tự, thời gian đọc. Bạn có thể chuyển sang tab “Mã Markdown” để xem đúng mã nguồn kèm số dòng sẽ ghi vào file .md.",
  },
  {
    question: "Nội dung Markdown có dùng được với ChatGPT, Notion, Obsidian không?",
    answer:
      "Có. File .md tạo ra là Markdown chuẩn với cú pháp # cho tiêu đề, **đậm**, *nghiêng*, - cho danh sách và bảng kiểu GitHub. Bạn có thể mở trực tiếp bằng Obsidian, Notion, VS Code hoặc dán vào các công cụ AI để tóm tắt, dịch hay tạo đề cương.",
  },
];
