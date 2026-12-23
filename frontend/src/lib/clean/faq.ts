export type CleanFaqItem = {
  question: string;
  answer: string;
};

export const CLEAN_FAQ: CleanFaqItem[] = [
  {
    question: "Công cụ làm sạch dữ liệu Excel có mất phí không?",
    answer:
      "Không. Bạn dùng miễn phí, không cần đăng ký tài khoản và không giới hạn số dòng. Công cụ phù hợp để dọn nhanh danh sách nhân sự, khách hàng hoặc bảng kê trước khi nhập vào phần mềm khác.",
  },
  {
    question: "File Excel của tôi có bị tải lên máy chủ không?",
    answer:
      "Không. File .xlsx hoặc .csv được đọc trực tiếp trong trình duyệt bằng JavaScript và không có dữ liệu nào được gửi đi. Công cụ hoạt động hoàn toàn offline sau khi trang tải xong.",
  },
  {
    question: "File Excel có nhiều sheet thì xử lý thế nào?",
    answer:
      "Công cụ đọc mọi sheet trong file .xlsx và hiện danh sách sheet để bạn chọn. Bạn bấm vào từng sheet để xem và làm sạch; mỗi sheet được lưu bộ tùy chọn riêng nên có thể chuẩn hóa khác nhau cho từng loại sheet (ví dụ sheet nhân sự khác sheet hóa đơn), rồi tải Excel cho từng sheet.",
  },
  {
    question: "Vì sao “hòa” và “hoà” làm Excel không khớp khi tra cứu?",
    answer:
      "Tiếng Việt có hai cách đặt dấu ở nhóm oa, oe, uy: kiểu cũ viết hòa, thúy, khỏe còn kiểu mới viết hoà, thuỷ, khoẻ. Excel coi hai cách viết này là hai giá trị khác nhau nên Remove Duplicates, VLOOKUP, XLOOKUP hoặc SUMIFS dễ bỏ sót. Công cụ có thể đưa toàn bộ bảng về một kiểu bạn chọn, sau đó bạn duyệt và bấm Chấp nhận từng ô hoặc Chọn tất cả.",
  },
  {
    question: "Công cụ phát hiện nghi ngờ sai dấu tên riêng như thế nào?",
    answer:
      "Với các cột văn bản như Họ và tên hoặc Tên công ty, công cụ bỏ dấu tiếng Việt để tạo khóa so khớp ngầm. Nếu từ hai dòng trở lên giống hệt nhau khi bỏ dấu nhưng khác dấu thanh (ví dụ “Nguyễn Văn Đỗ” và “Nguyễn Văn Đổ”), các ô lệch sẽ được gom vào bảng duyệt lỗi để bạn quyết định giữ hay sửa.",
  },
  {
    question: "Lỗi font TCVN3 và VNI là gì?",
    answer:
      "Đây là hai bảng mã cũ thường gặp trong dữ liệu xuất từ phần mềm kế toán hoặc file Word đời cũ. Khi mở bằng bảng mã Unicode, chữ Việt bị biến thành ký tự lạ như “Céng hoµ” (TCVN3) hoặc “Nguyeãn” (VNI). Công cụ tự nhận diện và chuyển các ký tự này về tiếng Việt có dấu chuẩn Unicode.",
  },
  {
    question: "Công cụ nhận diện lỗi font có làm hỏng chữ đã đúng không?",
    answer:
      "Không. Trước khi chuyển mã, công cụ kiểm tra xem ô đó đã là tiếng Việt Unicode chưa. Những ô đã đúng được giữ nguyên; chỉ các ô có dấu hiệu của bảng mã cũ mới được chuyển đổi.",
  },
  {
    question: "Tên riêng được chuẩn hóa theo quy tắc nào?",
    answer:
      "Công cụ xóa khoảng trắng thừa rồi viết hoa chữ cái đầu của từng từ, các chữ còn lại viết thường. Ví dụ “trÇn v¨n an” sau khi sửa font và chuẩn hóa thành “Trần Văn An”. Các cột không phải họ tên sẽ không bị đổi kiểu chữ.",
  },
  {
    question: "Số điện thoại và mã số thuế được sửa như thế nào?",
    answer:
      "Số điện thoại được bỏ dấu gạch, khoảng trắng thừa, đổi đầu số +84 hoặc 84 thành 0 và nhóm lại cho dễ đọc, ví dụ 0912 345 678. Mã số thuế được giữ 10 hoặc 13 chữ số, mã 13 số hiển thị thành 0123456789-001.",
  },
  {
    question: "Ngày tháng lộn xộn có được đưa về cùng một kiểu không?",
    answer:
      "Có. Các dạng như 1990-05-12, 12.5.90, 2024/3/8 hay 19900512 đều được đưa về DD/MM/YYYY, ví dụ 12/05/1990. Cột ngày được nhận diện theo tên cột như “Ngày sinh”, “Ngày cấp”, “Ngày ký”.",
  },
  {
    question: "Công cụ có sửa luôn dòng tiêu đề không?",
    answer:
      "Dòng tiêu đề chỉ được sửa lỗi font và khoảng trắng thừa để bạn đọc được tên cột. Các quy tắc như viết hoa tên riêng, chuẩn hóa điện thoại hay ngày tháng chỉ áp dụng cho phần dữ liệu bên dưới.",
  },
  {
    question: "Tôi có thể tải file .xls hoặc file PDF không?",
    answer:
      "Công cụ đọc trực tiếp file .xlsx và .csv. Với file .xls quá cũ hoặc PDF, bạn hãy mở bằng Excel rồi lưu lại thành .xlsx, hoặc copy dữ liệu và dán vào khung “Dán từ Excel”.",
  },
  {
    question: "Sau khi làm sạch, tôi nhận lại kết quả bằng cách nào?",
    answer:
      "Bạn có thể bấm “Copy bảng để dán vào Excel” rồi nhấn Ctrl + V, hoặc tải file Excel đã làm sạch. Những ô bạn đã bấm Chấp nhận trong bảng duyệt lỗi sẽ được tô vàng trên bảng xem trước, có ghi chú nội dung cũ trong file tải về và được ghi vào sheet “Thay doi” để bạn dễ đối chiếu.",
  },
];
