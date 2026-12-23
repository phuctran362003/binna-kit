export type XmlFixFaqItem = {
  question: string;
  answer: string;
};

export const XML_FIX_FAQ: XmlFixFaqItem[] = [
  {
    question: "Công cụ sửa những lỗi ký tự nào trong file XML?",
    answer:
      "Công cụ xử lý các ký tự đặc biệt chưa được mã hóa như dấu & trong tên công ty, dấu < hoặc > trong ghi chú, địa chỉ, tên hàng hóa. Ngoài ra, công cụ còn đổi các entity HTML quen thuộc như &nbsp; sang dạng XML hợp lệ, bỏ ký tự điều khiển không được phép và chỉnh khai báo encoding về UTF-8 để phần mềm thuế đọc được file sau khi lưu.",
  },
  {
    question: "File XML vốn đã đúng chuẩn có bị escape hai lần không?",
    answer:
      "Không. Những entity hợp lệ như &amp;, &lt;, &gt;, &quot;, &apos; hoặc &#8364; được giữ nguyên. Các đoạn trong CDATA, comment và khai báo XML cũng không bị thay đổi nội dung, nên bạn yên tâm khi sửa lại một file vừa sửa hoặc tải lên nhiều lần.",
  },
  {
    question: "Vì sao mở bằng Notepad thấy bình thường nhưng phần mềm thuế lại báo lỗi?",
    answer:
      "Trình soạn thảo văn bản chỉ hiển thị chữ nên bạn vẫn thấy dấu & hay dấu < bình thường. Với XML, dấu & là mở đầu một entity và dấu < là mở đầu một thẻ, nên chỉ cần một ký tự chưa được mã hóa là cả file bị coi là không hợp lệ. Công cụ này mã hóa đúng chỗ để file đọc được.",
  },
  {
    question: "Sau khi sửa mà file vẫn báo lỗi thì phải làm gì?",
    answer:
      "Công cụ kiểm tra lại cấu trúc sau khi sửa và báo bằng tiếng Việt vị trí còn lỗi, ví dụ thiếu thẻ đóng hoặc thẻ đóng không khớp. Những lỗi cấu trúc như vậy không phải lỗi ký tự nên bạn cần mở file gốc để kiểm tra thẻ bị thiếu hoặc tải lại file chuẩn từ cổng Thuế.",
  },
  {
    question: "Tôi có thể sửa nhiều file XML hoặc file nén ZIP cùng lúc không?",
    answer:
      "Có. Bạn kéo thả nhiều file .xml hoặc file .zip chứa các file XML; BinnaKit xử lý từng file, báo rõ file nào bị bỏ qua và lý do. Khi có nhiều file, nút tải sẽ đóng gói tất cả file đã sửa thành một file ZIP để bạn tải về một lần.",
  },
  {
    question: "Nội dung XML của tôi có bị gửi lên máy chủ không?",
    answer:
      "Không. Toàn bộ việc đọc file, sửa ký tự, kiểm tra cấu trúc và tạo file tải về đều diễn ra bằng JavaScript ngay trong trình duyệt trên máy bạn. BinnaKit không có chức năng tải file lên máy chủ, không lưu lịch sử và không yêu cầu đăng ký tài khoản.",
  },
];
