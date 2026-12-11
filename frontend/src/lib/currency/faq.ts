export type CurrencyFaqItem = {
  question: string;
  answer: string;
};

export const CURRENCY_FAQ: CurrencyFaqItem[] = [
  {
    question: "Công cụ quy đổi tiền tệ có mất phí hay cần đăng ký không?",
    answer:
      "Không. Bạn mở trang là dùng được ngay, không cần đăng ký, không cần đăng nhập và không giới hạn số lần quy đổi. Công cụ không gọi dịch vụ tỷ giá trả phí nào nên không phát sinh chi phí cho người dùng.",
  },
  {
    question: "Quy đổi tiền tệ có cần gọi API không?",
    answer:
      "Không. BinnaKit cố ý không gọi API tỷ giá. Công cụ dùng bảng tỷ giá tham khảo đi kèm và cho bạn tự nhập tỷ giá ngân hàng, nên mọi phép tính chạy 100% trên trình duyệt, không có dữ liệu nào được gửi đi và không phụ thuộc vào dịch vụ bên ngoài.",
  },
  {
    question: "Vậy tỷ giá lấy từ đâu và có chính xác tuyệt đối không?",
    answer:
      "Bảng tỷ giá tham khảo được cập nhật sẵn trong công cụ, ghi rõ ngày cập nhật ngay phía trên ô nhập tiền. Đây chỉ là số tham khảo để tính nhanh. Khi hạch toán hoặc lập chứng từ, bạn nên dùng tỷ giá mua/bán do ngân hàng hoặc đơn vị mình quy định — chỉ cần bật “Dùng tỷ giá tự nhập” và gõ đúng tỷ giá đó.",
  },
  {
    question: "Tôi muốn dùng đúng tỷ giá ngân hàng của công ty thì làm sao?",
    answer:
      "Bật ô “Dùng tỷ giá tự nhập” rồi gõ tỷ giá theo hướng 1 đơn vị tiền nguồn đổi được bao nhiêu đơn vị tiền đích. Ví dụ chọn USD → VNĐ và nhập 26.350. Mọi kết quả và bảng quy đổi bên dưới sẽ tính theo tỷ giá bạn nhập, kể cả tỷ giá chéo sang các đồng tiền khác.",
  },
  {
    question: "Nếu mất mạng hoặc máy công ty chặn mạng ngoài thì có dùng được không?",
    answer:
      "Có. Toàn bộ bảng tỷ giá và phép tính nằm sẵn trong trang nên công cụ hoạt động bình thường khi không có mạng, kể cả trên máy bị khóa quyền cài đặt hay chặn truy cập dịch vụ ngoài.",
  },
  {
    question: "Công cụ có quy đổi hàng loạt hay xuất Excel được không?",
    answer:
      "Có. Ngoài kết quả chính, trang hiển thị bảng quy đổi số tiền đó sang tất cả đơn vị tiền đang hỗ trợ. Bạn có thể bấm “Copy bảng để dán vào Excel” hoặc tải file Excel có sẵn tỷ giá, số tiền quy đổi và thông tin tỷ giá đã dùng.",
  },
  {
    question: "Vì sao số tiền quy đổi có thể lệch vài đồng so với ứng dụng ngân hàng?",
    answer:
      "Mỗi ngân hàng và mỗi ứng dụng dùng tỷ giá mua/bán cùng phí chuyển đổi khác nhau, cộng thêm thời điểm cập nhật khác nhau. Bảng tỷ giá đi kèm chỉ để ước tính nhanh, không thay thế bảng tỷ giá chính thức của đơn vị. Hãy bật tỷ giá tự nhập nếu cần khớp chính xác với ngân hàng.",
  },
  {
    question: "Công cụ có hỗ trợ đồng tiền nào?",
    answer:
      "Hiện hỗ trợ VNĐ, USD, EUR, JPY, KRW, CNY, GBP, AUD, SGD, THB, TWD, HKD, CAD, MYR và CHF. Mọi cặp tiền đều quy đổi trực tiếp được với nhau, không cần đổi trung gian qua USD.",
  },
];
