export type FaqItem = {
  question: string;
  answer: string;
};

export const INVOICE_FAQ: FaqItem[] = [
  {
    question: "Tôi có cần đăng ký tài khoản để gộp hóa đơn XML không?",
    answer:
      "Không. Bạn mở trang là dùng được ngay, không cần đăng ký, không cần đăng nhập và không mất phí. Công cụ cũng không giới hạn số lần sử dụng trong ngày.",
  },
  {
    question: "File hóa đơn của tôi có bị gửi lên máy chủ không?",
    answer:
      "Không. Toàn bộ file XML và ZIP được đọc bằng JavaScript ngay trên trình duyệt của bạn. Không có file nào được tải lên máy chủ, không có dữ liệu nào được lưu lại. Bạn có thể ngắt mạng sau khi trang tải xong và công cụ vẫn hoạt động bình thường.",
  },
  {
    question: "Tôi tải về một file ZIP từ cổng Thuế thì có dùng được không?",
    answer:
      "Được. Bạn kéo thả trực tiếp file .zip vào khung tải lên, hệ thống sẽ tự mở nén và tìm các file XML hóa đơn bên trong. Bạn cũng có thể kéo thả cả thư mục chứa nhiều file XML cùng lúc.",
  },
  {
    question: "Hóa đơn điện tử có nhiều mẫu XML khác nhau, công cụ có đọc được hết không?",
    answer:
      "Công cụ đọc theo cấu trúc hóa đơn điện tử phổ biến theo Nghị định 123/2020 và Thông tư 78/2021, đồng thời chấp nhận các khác biệt nhỏ về tên thẻ giữa những nhà cung cấp hóa đơn. Nếu gặp file chưa đọc được, công cụ sẽ bỏ qua file đó và báo rõ tên file, các file còn lại vẫn được xử lý bình thường.",
  },
  {
    question: "Cột “Chữ ký số” trong bảng kê có ý nghĩa gì?",
    answer:
      "Cột này cho biết hóa đơn có dữ liệu chữ ký số của người bán hay chưa. Trạng thái “Đã ký số” nghĩa là file XML có chứa chữ ký số. Bạn vẫn nên đối chiếu với hóa đơn gốc trên cổng tra cứu của Tổng cục Thuế trước khi kê khai.",
  },
  {
    question: "Tôi có thể gộp hóa đơn của nhiều tháng hoặc nhiều công ty không?",
    answer:
      "Có. Bạn có thể kéo thả nhiều đợt file liên tiếp, bảng kê sẽ được cộng dồn và tự sắp xếp theo ngày lập. Hóa đơn bị trùng (cùng số, cùng ngày, cùng người bán) sẽ được tự động loại bỏ để tránh lặp dòng.",
  },
  {
    question: "Vì sao một vài file bị bỏ qua?",
    answer:
      "Thường là do file không phải XML hóa đơn (ví dụ PDF, ảnh chụp), file XML bị hỏng khi tải về, hoặc file nén không có hóa đơn bên trong. Khi đó công cụ hiển thị tên file và lý do bằng tiếng Việt, bạn chỉ cần tải lại file đó từ cổng Thuế là được.",
  },
  {
    question: "Bảng kê tải về có dùng để kê khai thuế được không?",
    answer:
      "Bảng kê giúp bạn đối chiếu nhanh số hóa đơn, tiền hàng, tiền thuế và tổng thanh toán. Đây là công cụ hỗ trợ, không thay thế phần mềm kế toán hay tờ khai chính thức, nên bạn hãy kiểm tra lại số liệu với hóa đơn gốc trước khi nộp cho cơ quan thuế.",
  },
  {
    question: "Công cụ có giới hạn số lượng file không?",
    answer:
      "Không giới hạn cứng. Bạn có thể xử lý hàng trăm hóa đơn một lúc; công cụ đọc theo từng đợt nhỏ để giao diện không bị đơ. Với file quá lớn (trên 80MB), công cụ sẽ bỏ qua và báo để bạn tách nhỏ cho an toàn.",
  },
];
