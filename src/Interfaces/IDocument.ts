import { DocumentType } from "../enums/DoucumentType.js";

export interface IDocument {
    id: number;
    name: string;
    type: DocumentType;
    size: number;
}