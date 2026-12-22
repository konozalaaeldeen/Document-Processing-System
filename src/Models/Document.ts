import type { IDocument } from "../Interfaces/IDocument.js";
import { DocumentType } from "../enums/DoucumentType.js";

export const documents: IDocument[] = [
  {
    id: 1,
    name: "report.pdf",
    type: DocumentType.PDF,
    size: 250,
  },
  {
    id: 2,
    name: "students.xlsx",
    type: DocumentType.EXCEL,
    size: 750,
  },
  {
    id: 3,
    name: "lesson.docx",
    type: DocumentType.WORD,
    size: 300,
  },
  {
    id: 4,
    name: "image.png",
    type: DocumentType.IMAGE,
    size: 500,
  },
];