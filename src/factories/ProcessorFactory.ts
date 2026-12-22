import { DocumentType } from "../enums/DoucumentType.js";
import type { IProcessor } from "../Interfaces/IProcessor.js";


import { PDFProcessor } from "../Processors/PDFProcessor.js";
import { ImageProcessor } from "../Processors/ImageProcessor.js";
import { ExcelProcessor } from "../Processors/ExcelProcessor.js";
import { WordProcessor } from "../Processors/Wordprocessor.js";


export class ProcessorFactory {
    static getProcessor(type: DocumentType): IProcessor {
        switch (type) {
            case DocumentType.PDF:
                return new PDFProcessor();
            case DocumentType.EXCEL:
                return new ExcelProcessor();
            case DocumentType.WORD:
                return new WordProcessor();
            case DocumentType.IMAGE:
                return new ImageProcessor();
            default:
                throw new Error(`No processor avaliable for document type: ${DocumentType[type]}`)
        }
    }
}