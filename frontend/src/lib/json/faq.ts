export type JsonFaqItem = {
  question: string;
  answer: string;
};

export const JSON_FAQ: JsonFaqItem[] = [
  {
    question: "Dữ liệu JSON của tôi có được gửi lên máy chủ không?",
    answer:
      "Không. Nội dung JSON chỉ được đọc và xử lý bằng JavaScript ngay trong trình duyệt trên máy bạn. BinnaKit không có chức năng tải file lên máy chủ, không lưu lịch sử và không yêu cầu đăng ký tài khoản.",
  },
  {
    question: "JSON của tôi bị lỗi cú pháp thì có dùng được không?",
    answer:
      "Công cụ sẽ chỉ ra dòng, cột và lỗi thường gặp bằng tiếng Việt, ví dụ thiếu dấu phẩy, thiếu dấu đóng ngoặc hoặc dùng dấu nháy đơn. Bạn sửa đúng chỗ được gợi ý rồi dán lại, bảng xem trước sẽ tự cập nhật.",
  },
  {
    question: "Hai chế độ “Mỗi dòng một bản ghi” và “Tách chi tiết” khác nhau thế nào?",
    answer:
      "Chế độ mỗi dòng một bản ghi giữ nguyên mỗi đơn hàng trên một dòng, các trường lồng nhau được nối bằng dấu chấm như customer.name hay line_items.0.sku. Chế độ tách chi tiết nhân bản thông tin đơn hàng theo từng món, phù hợp để tính tổng, đếm số lượng hoặc làm PivotTable trong Excel.",
  },
  {
    question: "Công cụ có tự tìm danh sách nằm trong trường data, items hay results không?",
    answer:
      "Có. BinnaKit tự nhận diện các tên thường gặp như data, items, results, records, rows, orders, invoices, danh_sach hoặc du_lieu. Nếu JSON chỉ là một object đơn lẻ, công cụ sẽ coi cả object là một bản ghi và hiển thị thông báo rõ ràng.",
  },
  {
    question: "Tôi có thể bỏ bớt cột hoặc đổi tên cột trước khi tải Excel không?",
    answer:
      "Có. Trong phần chọn cột, bạn bỏ tick những cột không cần và bấm trực tiếp vào tên cột để sửa thành tiêu đề dễ đọc hơn. File Excel, file CSV và nút copy đều dùng đúng các cột bạn đã chọn.",
  },
  {
    question: "Số tiền trong JSON có được giữ là số để tính toán trong Excel không?",
    answer:
      "Có. Giá trị số như quantity, unit_price hay total được ghi vào Excel dưới dạng số, không phải chữ, nên bạn có thể cộng, nhân hoặc làm PivotTable ngay. Riêng mã đơn, số điện thoại hay mã số thuế vẫn được giữ nguyên như chuỗi để không mất số 0 ở đầu.",
  },
  {
    question: "JSON lớn hàng nghìn bản ghi có bị treo trình duyệt không?",
    answer:
      "Công cụ xử lý trực tiếp trong bộ nhớ trình duyệt và chỉ hiển thị trước 50 dòng để giữ trang nhẹ. Với file rất lớn, bạn nên đóng bớt tab khác và chờ vài giây; file Excel tải về vẫn có đầy đủ dữ liệu.",
  },
];
