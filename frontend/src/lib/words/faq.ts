export type WordsFaqItem = {
  question: string;
  answer: string;
};

export const WORDS_FAQ: WordsFaqItem[] = [
  {
    question: "Công cụ đổi số tiền thành chữ có mất phí hay cần đăng ký không?",
    answer:
      "Không. Bạn mở trang là dùng được ngay, không cần đăng ký, không cần đăng nhập và không giới hạn số lần đổi. Công cụ phù hợp để viết phiếu thu, phiếu chi, hợp đồng và bảng lương hằng ngày.",
  },
  {
    question: "Số tiền tôi nhập có bị gửi lên máy chủ không?",
    answer:
      "Không. Mọi phép đổi số được tính bằng JavaScript ngay trên trình duyệt của bạn. Trang không có chức năng tải dữ liệu lên máy chủ và không lưu lại nội dung bạn đã nhập.",
  },
  {
    question: "Vì sao công cụ đọc 15 là “mười lăm” mà không phải “mười năm”?",
    answer:
      "Đây là cách đọc chuẩn trong văn bản kế toán Việt Nam: số 5 ở hàng đơn vị sau “mười”, “hai mươi”, “ba mươi”… đọc là “lăm”; số 1 đọc là “mốt” khi hàng chục lớn hơn 1; số 4 đọc là “tư”. Ví dụ: 21 là “hai mươi mốt”, 24 là “hai mươi tư”, 25 là “hai mươi lăm”.",
  },
  {
    question: "Số 1.005 sẽ được đọc như thế nào?",
    answer:
      "Công cụ đọc đầy đủ theo quy tắc kế toán: “một nghìn không trăm lẻ năm”. Những nhóm số ở giữa được đọc cả hàng trăm để câu chữ rõ ràng, tránh nhầm lẫn khi đọc trên chứng từ.",
  },
  {
    question: "Tôi muốn đổi cả cột số tiền trong Excel thì làm sao?",
    answer:
      "Bạn chuyển sang thẻ “Dán cả cột từ Excel”, copy cột số tiền trong Excel rồi dán vào khung. Bấm “Đổi tất cả” để nhận kết quả cho từng dòng, sau đó dùng nút “Copy bảng để dán vào Excel” hoặc tải file Excel để ghép lại vào bảng tính của bạn.",
  },
  {
    question: "Công cụ có đổi được số tiền có phần lẻ không?",
    answer:
      "Có. Phần lẻ được đọc sau chữ “phẩy”, ví dụ 1.234,5 đọc là “một nghìn hai trăm ba mươi tư phẩy năm”. Với USD hoặc EUR, bản tiếng Anh đọc phần lẻ theo kiểu “point”, ví dụ 150.75 là “one hundred fifty point seven five US dollars”.",
  },
  {
    question: "Chữ “chẵn” dùng trong trường hợp nào?",
    answer:
      "“Chẵn” thường được thêm sau đơn vị tiền khi số tiền là số tròn, không có phần lẻ, ví dụ “Một triệu đồng chẵn”. Bạn có thể bật hoặc tắt tùy chọn này bằng ô tick “Thêm chữ chẵn”.",
  },
  {
    question: "Tôi có thể đổi sang tiếng Anh để viết hóa đơn cho khách nước ngoài không?",
    answer:
      "Có. Chọn “English” ở phần Ngôn ngữ, công cụ sẽ đọc số theo chuẩn tiếng Anh Mỹ kèm đơn vị tiền tương ứng: VND là “Vietnamese dong”, USD là “US dollars”, EUR là “euros”.",
  },
  {
    question: "Những số tiền quá lớn như hàng tỷ có đổi được không?",
    answer:
      "Có. Công cụ xử lý được tới hàng nghìn tỷ và hơn nữa. Với số rất lớn, bạn nên kiểm tra lại câu chữ một lần trước khi dán vào hợp đồng hoặc chứng từ quan trọng.",
  },
];
