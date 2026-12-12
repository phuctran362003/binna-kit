export type FinanceFaqItem = {
  question: string;
  answer: string;
};

export const FINANCE_FAQ: FinanceFaqItem[] = [
  {
    question: "Làm sao chuyển dữ liệu giao dịch ngân hàng sang Excel?",
    answer:
      "Bạn dán nội dung hoặc kéo thả file JSON/XML xuất từ ngân hàng, phần mềm kế toán. BinnaKit tự tìm danh sách giao dịch, đưa mỗi giao dịch thành một dòng và mỗi trường như ngày, người nhận, số tiền, số dư thành một cột. Sau đó bạn tải file Excel, CSV hoặc copy dán thẳng vào Excel.",
  },
  {
    question: "Công cụ nhận những định dạng file nào?",
    answer:
      "Công cụ nhận JSON và XML, gồm cả file XML kiểu ISO 20022 / CAMT có các thẻ Ntry lặp lại. Bạn có thể dán trực tiếp nội dung hoặc tải file .json, .xml, .txt. File xuất từ API ngân hàng, sổ cái, phần mềm kế toán hoặc cổng thanh toán đều dùng được nếu là JSON/XML.",
  },
  {
    question: "File PDF sao kê hoặc ảnh chụp bảng kê có chuyển được không?",
    answer:
      "Hiện công cụ chỉ xử lý dữ liệu có cấu trúc là JSON/XML. Với sao kê PDF hoặc ảnh chụp, bạn nên tải file JSON/XML từ ngân hàng hoặc phần mềm kế toán; nếu chỉ có PDF, cần dùng công cụ nhận dạng tài liệu để chuyển sang bảng trước. BinnaKit không gửi file lên máy chủ để đọc PDF.",
  },
  {
    question:
      "Hai chế độ “Mỗi giao dịch một dòng” và “Giữ phân cấp tài khoản” khác nhau thế nào?",
    answer:
      "Chế độ mỗi giao dịch một dòng lặp lại thông tin tài khoản trên từng dòng, phù hợp để lọc, cộng tổng và làm PivotTable. Chế độ giữ phân cấp tài khoản ghi thông tin tài khoản một lần ở dòng đầu, rồi liệt kê các giao dịch bên dưới, phù hợp khi bạn muốn nhìn sao kê theo từng tài khoản hoặc từng kỳ.",
  },
  {
    question: "Số tiền và số dư có được giữ là số để tính toán không?",
    answer:
      "Có. Các trường số tiền, số dư, số lượng được nhận diện và ghi vào Excel dưới dạng số, căn phải và có định dạng hàng nghìn. Riêng số tài khoản, mã giao dịch, mã tham chiếu vẫn giữ nguyên dạng chữ để không mất số 0 ở đầu.",
  },
  {
    question: "Bút toán ghi nợ (DBIT) trong file CAMT có được chuyển thành số âm không?",
    answer:
      "Có. Với file XML có chỉ tiêu CdtDbtInd hoặc CreditDebitIndicator, BinnaKit đọc chỉ tiêu này và đổi số tiền của bút toán ghi nợ thành số âm. Nhờ vậy bạn cộng cột số tiền là ra biến động số dư đúng dấu, không phải sửa tay từng dòng.",
  },
  {
    question: "File có nhiều tài khoản hoặc nhiều kỳ sao kê thì sao?",
    answer:
      "Công cụ tự thu thập các danh sách giao dịch nằm trong từng tài khoản, từng kỳ sao kê và gộp lại thành một bảng. Thông tin tài khoản, tiền tệ và kỳ sao kê được mang xuống từng dòng ở chế độ phẳng, hoặc giữ thành từng nhóm ở chế độ phân cấp.",
  },
  {
    question: "Dữ liệu tài chính của tôi có được gửi lên máy chủ không?",
    answer:
      "Không. Toàn bộ việc đọc file, làm phẳng dữ liệu và tạo Excel diễn ra ngay trong trình duyệt trên máy bạn. BinnaKit không có chức năng tải file lên máy chủ, không lưu lịch sử giao dịch và không yêu cầu đăng nhập. Bạn có thể ngắt mạng sau khi trang tải xong để kiểm tra.",
  },
  {
    question: "Tôi có thể bỏ bớt cột hoặc đổi tên cột trước khi tải Excel không?",
    answer:
      "Có. Trong phần chọn cột, bạn bỏ tick những cột không cần như mã kỹ thuật hay thông tin nội bộ, rồi bấm vào tiêu đề để đổi thành tên dễ đọc. File Excel, file CSV và nút copy đều dùng đúng các cột bạn đã chọn.",
  },
];
