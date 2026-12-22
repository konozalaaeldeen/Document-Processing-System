
import { existsSync, readFileSync, writeFileSync } from "fs";
import * as path from "path";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import sharp from "sharp";
import ExcelJS from "exceljs";
import PizZip from "pizzip";

import type { IDocument } from "../Interfaces/IDocument.js";
import type { IProcessor } from "../Interfaces/IProcessor.js";
import { DocumentType } from "../enums/DoucumentType.js";

export class WatermarkDecorator implements IProcessor {
  constructor(
    private processor: IProcessor,
    private watermarkText: string,
    private filePath?: string
  ) {}

  async process(document: IDocument): Promise<void> {
    await this.processor.process(document);

    console.log("DEBUG WatermarkDecorator:", {
      filePath: this.filePath,
      exists: this.filePath ? existsSync(this.filePath) : false,
      watermarkText: this.watermarkText,
      docType: document.type,
    });

    if (
      !this.filePath ||
      !this.watermarkText.trim() ||
      !existsSync(this.filePath)
    ) {
      console.warn(
        "Skipped watermarking: missing filePath, empty watermarkText, or file does not exist."
      );
      return;
    }

    const parsed = path.parse(this.filePath);
    const outputPath = path.join(
      parsed.dir,
      `${parsed.name}_watermarked${parsed.ext}`
    );

    switch (document.type) {
      case DocumentType.PDF:
        await this.watermarkPdf(this.filePath, outputPath);
        break;

      case DocumentType.IMAGE:
        await this.watermarkImage(this.filePath, outputPath);
        break;

      case DocumentType.EXCEL:
        await this.watermarkExcel(this.filePath, outputPath);
        break;

      case DocumentType.WORD:
        this.watermarkWord(this.filePath, outputPath);
        break;

      default:
        console.warn(
          `Unsupported document.type for watermarking: ${String(document.type)}`
        );
        return;
    }

    console.log(`Watermark saved to: ${outputPath}`);
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  private sanitizePdfText(text: string): string {
    const cleaned = text.replace(/[^\x20-\x7E]/g, "").trim();
    return cleaned || "WATERMARK";
  }

  private async watermarkPdf(
    input: string,
    output: string
  ): Promise<void> {
    const bytes = readFileSync(input);

    if (bytes.subarray(0, 5).toString("utf8") !== "%PDF-") {
      console.warn(
        `Skipping PDF watermark: "${input}" is not a valid PDF file.`
      );
      return;
    }

    const doc = await PDFDocument.load(bytes);
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const pinkColor = rgb(194 / 255, 79 / 255, 137 / 255);
    const pdfText = this.sanitizePdfText(this.watermarkText);

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();

      const positions = [
        { x: width * 0.35, y: height * 0.72 },
        { x: width * 0.35, y: height * 0.28 },
      ];

      for (const pos of positions) {
        page.drawText(pdfText, {
          x: pos.x,
          y: pos.y,
          size: 22,
          font,
          color: pinkColor,
          opacity: 0.55,
          rotate: degrees(20),
        });
      }
    }

    writeFileSync(output, await doc.save());
  }

  private async watermarkImage(
    input: string,
    output: string
  ): Promise<void> {
    try {
      const img = sharp(readFileSync(input));
      const { width = 800, height = 600 } = await img.metadata();

      const safeText = this.escapeXml(this.watermarkText);
      const cx = Math.round(width / 2);
      const cy = Math.round(height / 2);

      const svg = Buffer.from(`
        <svg width="${width}" height="${height}">
          <g transform="translate(${cx}, ${cy}) rotate(-18)" opacity="0.65">
            <line
              x1="-130"
              y1="-6"
              x2="130"
              y2="-6"
              stroke="rgb(194, 79, 137)"
              stroke-width="2"
            />
            <text
              x="0"
              y="6"
              text-anchor="middle"
              fill="rgb(194, 79, 137)"
              font-size="30"
              font-weight="bold"
              font-family="Arial, sans-serif"
            >✦ ${safeText} ✦</text>
          </g>
        </svg>
      `);

      const buffer = await img.composite([{ input: svg }]).toBuffer();

      writeFileSync(output, buffer);
    } catch {
      console.warn(
        `Skipping image watermark: "${input}" is not a valid or supported image file.`
      );
    }
  }

  // Excel watermark: visible inside the worksheet only
  private async watermarkExcel(
    input: string,
    output: string
  ): Promise<void> {
    if (path.extname(input).toLowerCase() !== ".xlsx") return;

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(input);

      for (const sheet of workbook.worksheets) {
        // Add watermark in cell J1
        const targetRow = sheet.getRow(1);
        const badgeCell = targetRow.getCell(10);

        badgeCell.value = `✦ ${this.watermarkText} ✦`;

        badgeCell.font = {
          name: "Arial",
          size: 16,
          bold: true,
          color: { argb: "FFC24F89" },
        };

        badgeCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFCE8F1" },
        };

        badgeCell.alignment = {
          horizontal: "center",
          vertical: "middle",
        };

        sheet.getColumn(10).width = Math.max(
          sheet.getColumn(10).width || 12,
          24
        );

        targetRow.height = Math.max(
          targetRow.height || 15,
          30
        );

        // No header or footer watermark
      }

      await workbook.xlsx.writeFile(output);
    } catch {
      console.warn(
        `Skipping Excel watermark: "${input}" is not a valid .xlsx zip archive.`
      );
    }
  }

  private watermarkWord(
    input: string,
    output: string
  ): void {
    if (path.extname(input).toLowerCase() !== ".docx") return;

    try {
      const zip = new PizZip(readFileSync(input, "binary"));

      const docXmlFile = zip.file("word/document.xml");

      if (!docXmlFile) {
        console.warn(
          `Skipping Word watermark: "${input}" is missing word/document.xml.`
        );
        return;
      }

      const safeText = this.escapeXml(this.watermarkText);

      const headerXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
        `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>` +
        `<w:r><w:rPr><w:color w:val="C24F89"/><w:b/><w:sz w:val="28"/></w:rPr>` +
        `<w:t xml:space="preserve">✦ ${safeText} ✦</w:t></w:r></w:p>` +
        `</w:hdr>`;

      zip.file("word/header1.xml", headerXml);

      // Update Content Types
      const contentTypesFile = zip.file("[Content_Types].xml");

      if (contentTypesFile) {
        let ctXml = contentTypesFile.asText();

        if (!ctXml.includes("/word/header1.xml")) {
          ctXml = ctXml.replace(
            "</Types>",
            `<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>`
          );

          zip.file("[Content_Types].xml", ctXml);
        }
      }

      // Update document relationships
      const relsPath = "word/_rels/document.xml.rels";
      const relsFile = zip.file(relsPath);
      const headerRelId = "rIdWatermarkHdr1";

      if (relsFile) {
        let relsXml = relsFile.asText();

        if (!relsXml.includes("header1.xml")) {
          relsXml = relsXml.replace(
            "</Relationships>",
            `<Relationship Id="${headerRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>`
          );

          zip.file(relsPath, relsXml);
        }
      }

      // Update document XML
      let docXml = docXmlFile.asText();

      if (!docXml.includes("w:headerReference")) {
        const headerRef =
          `<w:headerReference w:type="default" r:id="${headerRelId}"/>`;

        if (docXml.includes("<w:sectPr")) {
          docXml = docXml.replace(
            /<w:sectPr([^>]*)>/,
            `<w:sectPr$1>${headerRef}`
          );
        } else {
          docXml = docXml.replace(
            "</w:body>",
            `<w:sectPr>${headerRef}</w:sectPr></w:body>`
          );
        }
      }

      zip.file("word/document.xml", docXml);

      writeFileSync(
        output,
        zip.generate({ type: "nodebuffer" })
      );
    } catch {
      console.warn(
        `Skipping Word watermark: "${input}" is not a valid .docx zip archive.`
      );
    }
  }
}
