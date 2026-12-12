/** Realistic Vietnamese bank / ledger samples for the financial data tool. */

export const SAMPLE_FINANCE_JSON = JSON.stringify(
  {
    bank: "Ngân hàng TMCP Á Châu (ACB)",
    account: "0532013000",
    account_name: "Công ty TNHH Minh Phát",
    currency: "VND",
    opening_balance: 4000000,
    period: "01/03/2026 – 31/03/2026",
    transactions: [
      {
        id: "TX10001",
        date: "2026-03-01",
        type: "debit",
        counterparty: "Điện lực Hà Nội",
        category: "Tiền điện",
        description: "Thanh toán hóa đơn tiền điện tháng 02/2026",
        amount: -845000,
        balance: 3155000,
      },
      {
        id: "TX10002",
        date: "2026-03-02",
        type: "debit",
        counterparty: "Cây xăng Petrolimex 4471",
        category: "Nhiên liệu",
        description: "Đổ xăng xe giao hàng",
        amount: -521000,
        balance: 2634000,
      },
      {
        id: "TX10003",
        date: "2026-03-03",
        type: "credit",
        counterparty: "Công ty CP Thương mại An Khang",
        category: "Thu tiền hàng",
        description: "Thu tiền đơn hàng DH-2026-002",
        amount: 2400000,
        balance: 5034000,
      },
      {
        id: "TX10004",
        date: "2026-03-05",
        type: "debit",
        counterparty: "Công ty TNHH Văn phòng phẩm Hồng Hà",
        category: "Mua văn phòng phẩm",
        description: "Mua giấy A4 và bút bi cho văn phòng",
        amount: -1250000,
        balance: 3784000,
      },
      {
        id: "TX10005",
        date: "2026-03-08",
        type: "credit",
        counterparty: "Công ty TNHH Minh Phát",
        category: "Nộp tiền vào tài khoản",
        description: "Bổ sung vốn lưu động",
        amount: 12000000,
        balance: 15784000,
      },
    ],
  },
  null,
  2,
);

export const SAMPLE_FINANCE_JSON_LABEL =
  "Dữ liệu mẫu: tài khoản ACB có 5 giao dịch tháng 03/2026";

export const SAMPLE_FINANCE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>ACB-STMT-202603</MsgId>
      <CreDtTm>2026-03-31T18:00:00</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>STMT-2026-03-001</Id>
      <Acct>
        <Id>
          <IBAN>0532013000</IBAN>
        </Id>
        <Ccy>VND</Ccy>
        <Nm>Công ty TNHH Minh Phát</Nm>
      </Acct>
      <Ntry>
        <Amt Ccy="VND">845000</Amt>
        <CdtDbtInd>DBIT</CdtDbtInd>
        <BookgDt>
          <Dt>2026-03-01</Dt>
        </BookgDt>
        <NtryDtls>
          <TxDtls>
            <RltdPties>
              <Cdtr>
                <Nm>Điện lực Hà Nội</Nm>
              </Cdtr>
            </RltdPties>
            <RmtInf>
              <Ustrd>Thanh toán hóa đơn tiền điện tháng 02/2026</Ustrd>
            </RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="VND">2400000</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <BookgDt>
          <Dt>2026-03-03</Dt>
        </BookgDt>
        <NtryDtls>
          <TxDtls>
            <RltdPties>
              <Dbtr>
                <Nm>Công ty CP Thương mại An Khang</Nm>
              </Dbtr>
            </RltdPties>
            <RmtInf>
              <Ustrd>Thu tiền đơn hàng DH-2026-002</Ustrd>
            </RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="VND">1250000</Amt>
        <CdtDbtInd>DBIT</CdtDbtInd>
        <BookgDt>
          <Dt>2026-03-05</Dt>
        </BookgDt>
        <NtryDtls>
          <TxDtls>
            <RltdPties>
              <Cdtr>
                <Nm>Công ty TNHH Văn phòng phẩm Hồng Hà</Nm>
              </Cdtr>
            </RltdPties>
            <RmtInf>
              <Ustrd>Mua giấy A4 và bút bi cho văn phòng</Ustrd>
            </RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>
`;

export const SAMPLE_FINANCE_XML_LABEL =
  "Dữ liệu mẫu: sao kê XML kiểu ISO 20022 / CAMT có 3 bút toán";
