export type CurrencyFaqItem = {
  question: string;
  answer: string;
};

export const CURRENCY_FAQ: CurrencyFaqItem[] = [
  {
    question: "Công cụ quy đổi tiền tệ có mất phí hay cần đăng ký không?",
    answer:
      "Không. Bạn mở trang là dùng được ngay, không cần đăng ký, không cần đăng nhập và không giới hạn số lần quy đổi. Công cụ chỉ dùng nguồn tỷ giá công khai, miễn phí nên không phát sinh chi phí cho người dùng.",
  },
  {
    question: "Tỷ giá trên trang được lấy từ đâu và cập nhật khi nào?",
    answer:
      "Khi bạn mở công cụ, trang tự tải bảng tỷ giá mới nhất từ nguồn dữ liệu công khai, miễn phí (currency-api qua CDN jsDelivr, dự phòng open.er-api.com). Dòng “Tỷ giá cập nhật” ngay phía trên ô nhập tiền hiển thị đúng ngày công bố của nguồn đó. Bạn cũng có thể bấm “Làm mới tỷ giá” để lấy lại số mới bất cứ lúc nào.",
  },
  {
    question: "Vậy tỷ giá có chính xác tuyệt đối không?",
    answer:
      "Đây là tỷ giá tham khảo để tính nhanh, không phải tỷ giá giao dịch của ngân hàng. Khi hạch toán hoặc lập chứng từ, bạn nên dùng tỷ giá mua/bán do ngân hàng hoặc đơn vị mình quy định — chỉ cần bật “Dùng tỷ giá tự nhập” và gõ đúng tỷ giá đó.",
  },
  {
    question: "Tôi muốn dùng đúng tỷ giá ngân hàng của công ty thì làm sao?",
    answer:
      "Bật ô “Dùng tỷ giá tự nhập” rồi gõ tỷ giá theo hướng 1 đơn vị tiền nguồn đổi được bao nhiêu đơn vị tiền đích. Ví dụ chọn USD → VNĐ và nhập 26.350. Mọi kết quả và bảng quy đổi bên dưới sẽ tính theo tỷ giá bạn nhập, kể cả tỷ giá chéo sang các đồng tiền khác.",
  },
  {
    question: "Số tiền tôi nhập có bị gửi lên mạng không?",
    answer:
      "Không. Trang chỉ tải về bảng tỷ giá; số tiền, kết quả quy đổi và file Excel đều được tính ngay trong trình duyệt. BinnaKit không có máy chủ lưu dữ liệu người dùng, không cần tài khoản và không ghi lại nội dung bạn nhập.",
  },
  {
    question: "Nếu mất mạng hoặc máy công ty chặn mạng ngoài thì có dùng được không?",
    answer:
      "Có. Khi không kết nối được nguồn tỷ giá, công cụ tự chuyển sang bảng tỷ giá dự phòng đi kèm, có ghi rõ ngày cập nhật, và vẫn quy đổi, copy, xuất Excel bình thường. Bạn có thể bật tỷ giá tự nhập nếu cần đúng số đang áp dụng.",
  },
  {
    question: "Công cụ có quy đổi hàng loạt hay xuất Excel được không?",
    answer:
      "Có. Ngoài kết quả chính, trang hiển thị bảng quy đổi số tiền đó sang tất cả đơn vị tiền đang hỗ trợ, kèm cột đọc số tiền bằng chữ. Bạn có thể bấm “Copy bảng để dán vào Excel” hoặc tải file Excel có sẵn tỷ giá, số tiền quy đổi, phần đọc bằng chữ và thông tin nguồn, ngày cập nhật của tỷ giá đã dùng.",
  },
  {
    question: "Kết quả quy đổi có được đọc thành chữ tiếng Việt không?",
    answer:
      "Có. Ngay dưới số tiền quy đổi, công cụ hiển thị phiên âm bằng chữ tiếng Việt, ví dụ 9.380.339.786 VNĐ được đọc là “chín tỷ ba trăm tám mươi triệu ba trăm ba mươi chín nghìn bảy trăm tám mươi sáu đồng”. Bạn có thể bấm nút biểu tượng copy cạnh phần đọc bằng chữ để dán vào hợp đồng, báo giá hoặc phiếu thu. Phần đọc số tính theo đúng đơn vị tiền đích và tự làm tròn theo số chữ số thập phân của đồng tiền đó.",
  },
  {
    question: "Vì sao số tiền quy đổi có thể lệch vài đồng so với ứng dụng ngân hàng?",
    answer:
      "Mỗi ngân hàng và mỗi ứng dụng dùng tỷ giá mua/bán cùng phí chuyển đổi khác nhau, cộng thêm thời điểm cập nhật khác nhau. Bảng tỷ giá của công cụ chỉ để ước tính nhanh, không thay thế bảng tỷ giá chính thức của đơn vị. Hãy bật tỷ giá tự nhập nếu cần khớp chính xác với ngân hàng.",
  },
  {
    question: "Công cụ có hỗ trợ đồng tiền nào?",
    answer:
      "Hiện hỗ trợ VNĐ, USD, EUR, JPY, KRW, CNY, GBP, AUD, SGD, THB, TWD, HKD, CAD, MYR và CHF. Mọi cặp tiền đều quy đổi trực tiếp được với nhau, không cần đổi trung gian qua USD.",
  },
];
