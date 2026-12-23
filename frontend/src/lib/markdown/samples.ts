export const SAMPLE_MARKDOWN_LABEL = "hop-dong-dich-vu-mau.docx · Hợp đồng mẫu";

const CONTENT_TYPES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>`;

const ROOT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const DOCUMENT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>`;

const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/></w:style>
</w:styles>`;

const NUMBERING_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/></w:lvl></w:abstractNum>
<w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
<w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>
</w:numbering>`;

function paragraph(styleId: string, runs: string): string {
  return `<w:p><w:pPr><w:pStyle w:val="${styleId}"/></w:pPr>${runs}</w:p>`;
}

function listParagraph(numId: number, runs: string): string {
  return `<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${numId}"/></w:numPr></w:pPr>${runs}</w:p>`;
}

function run(text: string, options: { bold?: boolean; italic?: boolean } = {}): string {
  const props: string[] = [];
  if (options.bold) props.push("<w:b/>");
  if (options.italic) props.push("<w:i/>");
  const rPr = props.length ? `<w:rPr>${props.join("")}</w:rPr>` : "";
  return `<w:r>${rPr}<w:t xml:space="preserve">${text}</w:t></w:r>`;
}

function cell(text: string): string {
  return `<w:tc>${paragraph("Normal", run(text))}</w:tc>`;
}

function row(cells: string[]): string {
  return `<w:tr>${cells.map(cell).join("")}</w:tr>`;
}

const DOCUMENT_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>
${paragraph("Title", run("Hợp đồng cung cấp dịch vụ kế toán"))}
${paragraph("Normal", run("Bên A: ", { bold: true }) + run("Công ty TNHH Minh Phát") + run(" (sau đây gọi là “Bên thuê dịch vụ”).", { italic: true }))}
${paragraph("Normal", run("Bên B: ", { bold: true }) + run("Công ty TNHH Dịch vụ Kế toán An Khang."))}
${paragraph("Heading1", run("Điều 1. Phạm vi công việc"))}
${paragraph("Normal", run("Bên B cung cấp dịch vụ kế toán trọn gói, ") + run("chịu trách nhiệm về tính chính xác của số liệu", { bold: true }) + run(" và hướng dẫn Bên A chuẩn bị chứng từ đầy đủ theo quy định hiện hành."))}
${listParagraph(1, run("Ghi nhận chứng từ đầu vào, đầu ra hằng tháng."))}
${listParagraph(1, run("Lập báo cáo thuế GTGT và quyết toán thuế năm."))}
${paragraph("Normal", run("Hai bên thỏa thuận các mốc bàn giao như sau:"))}
${listParagraph(2, run("Bàn giao chứng từ trước ngày 05 hằng tháng."))}
${listParagraph(2, run("Thanh toán phí dịch vụ trong vòng 7 ngày kể từ ngày nhận hóa đơn."))}
${paragraph("Heading2", run("Điều 2. Biểu phí dịch vụ"))}
<w:tbl>
${row(["STT", "Hạng mục", "Thành tiền (VND)"])}
${row(["1", "Kế toán trọn gói hằng tháng", "3.000.000"])}
${row(["2", "Quyết toán thuế năm", "5.000.000"])}
</w:tbl>
${paragraph("Heading2", run("Điều 3. Hiệu lực hợp đồng"))}
${paragraph("Normal", run("Hợp đồng có hiệu lực kể từ ngày ký và được lập thành hai bản, mỗi bên giữ một bản có giá trị pháp lý như nhau."))}
<w:sectPr/>
</w:body>
</w:document>`;

/** Build a real .docx in the browser (no network) so visitors can try the tool in one click. */
export async function createSampleDocxFile(): Promise<File> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  zip.file("[Content_Types].xml", CONTENT_TYPES_XML);
  zip.file("_rels/.rels", ROOT_RELS_XML);
  zip.file("word/document.xml", DOCUMENT_XML);
  zip.file("word/_rels/document.xml.rels", DOCUMENT_RELS_XML);
  zip.file("word/styles.xml", STYLES_XML);
  zip.file("word/numbering.xml", NUMBERING_XML);

  const blob = await zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  return new File([blob], "hop-dong-dich-vu-mau.docx", {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
