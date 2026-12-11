/** Realistic Vietnamese sample data for the JSON → Excel tool. */
export const SAMPLE_ORDER_JSON = JSON.stringify(
  [
    {
      ma_don: "DH-2026-001",
      ngay_dat: "2026-05-12",
      trang_thai: "Đã giao",
      customer: {
        name: "Công ty TNHH Minh Phát",
        tax_id: "0101234567",
        phone: "024 3856 7890",
        address: {
          street: "18 Lý Thường Kiệt",
          district: "Hoàn Kiếm",
          city: "Hà Nội",
        },
      },
      line_items: [
        {
          sku: "VT-001",
          name: "Giấy A4 Double A 70gsm",
          unit: "ream",
          quantity: 25,
          unit_price: 72000,
          amount: 1800000,
        },
        {
          sku: "VT-014",
          name: "Bút bi Thiên Long TL-027",
          unit: "hộp",
          quantity: 8,
          unit_price: 54000,
          amount: 432000,
        },
        {
          sku: "VT-032",
          name: "Kẹp bướm 32mm",
          unit: "hộp",
          quantity: 10,
          unit_price: 38000,
          amount: 380000,
        },
      ],
      shipping_fee: 35000,
      total: 2647000,
      paid: true,
      note: "Giao trong giờ hành chính",
    },
    {
      ma_don: "DH-2026-002",
      ngay_dat: "2026-05-14",
      trang_thai: "Chờ giao",
      customer: {
        name: "Công ty CP Thương mại An Khang",
        tax_id: "0314567890",
        phone: "028 3822 1155",
        address: {
          street: "92 Nguyễn Thị Minh Khai",
          district: "Quận 1",
          city: "TP. Hồ Chí Minh",
        },
      },
      line_items: [
        {
          sku: "TB-008",
          name: "Máy tính Casio FX-580VN X",
          unit: "cái",
          quantity: 4,
          unit_price: 690000,
          amount: 2760000,
        },
        {
          sku: "VT-045",
          name: "Sổ tay bìa da A5",
          unit: "quyển",
          quantity: 20,
          unit_price: 48000,
          amount: 960000,
        },
      ],
      shipping_fee: 0,
      total: 3720000,
      paid: false,
      note: "Xuất hóa đơn theo mã số thuế công ty",
    },
    {
      ma_don: "DH-2026-003",
      ngay_dat: "2026-05-15",
      trang_thai: "Đã hủy",
      customer: {
        name: "Anh Nguyễn Văn Dũng",
        tax_id: "",
        phone: "0912 345 678",
        address: {
          street: "45 Trần Phú",
          district: "Hải Châu",
          city: "Đà Nẵng",
        },
      },
      line_items: [
        {
          sku: "TB-021",
          name: "Chuột không dây Logitech M170",
          unit: "cái",
          quantity: 1,
          unit_price: 320000,
          amount: 320000,
        },
      ],
      shipping_fee: 25000,
      total: 345000,
      paid: false,
      note: "Khách đổi ý, đã hoàn tiền",
    },
  ],
  null,
  2,
);

export const SAMPLE_ORDER_LABEL = "Dữ liệu mẫu: 3 đơn hàng có khách hàng và chi tiết món";
