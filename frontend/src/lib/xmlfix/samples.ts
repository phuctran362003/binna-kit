export const SAMPLE_BROKEN_XML_LABEL = "Mẫu · Hóa đơn XML lỗi ký tự &, <, >";

export const SAMPLE_BROKEN_XML = `<?xml version="1.0" encoding="UTF-16"?>
<HOA_DON>
  <!-- Ghi chú kỹ thuật: nội dung trong comment & CDATA phải giữ nguyên -->
  <THONG_TIN>
    <TEN_NGUOI_BAN>Công ty TNHH A & B</TEN_NGUOI_BAN>
    <DIA_CHI>Số 12, đường Lê Lợi < Quận 1 ></DIA_CHI>
    <GHI_CHU>Hàng hóa &nbsp; giao đủ, đơn giá < 100.000đ & chưa VAT</GHI_CHU>
    <MA_SO_THUE>0312345678</MA_SO_THUE>
    <MO_TA><![CDATA[Nội dung <đã đúng> & giữ nguyên]]></MO_TA>
  </THONG_TIN>
  <CHI_TIET>
    <TEN_HANG>Giấy A4 & mực in</TEN_HANG>
    <SO_LUONG>10</SO_LUONG>
    <GHI_CHU_KY_TU>Ký tự đã đúng: &amp; &lt; &gt; &#8364;</GHI_CHU_KY_TU>
  </CHI_TIET>
</HOA_DON>
`;
