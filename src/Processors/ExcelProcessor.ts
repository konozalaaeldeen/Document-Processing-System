import type { IDocument } from "../Interfaces/IDocument.js";
import type { IProcessor } from "../Interfaces/IProcessor.js";

export class ExcelProcessor implements IProcessor {
    process(document: IDocument): void {
        console.log(`Processing Exel :${document.name}`)
    }
}