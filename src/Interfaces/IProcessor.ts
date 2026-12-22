import type { IDocument } from "./IDocument.js";

export interface IProcessor{
    process(document: IDocument): void;
}

