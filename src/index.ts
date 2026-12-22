import { DocumentType } from "./enums/DoucumentType.js";
import { ProcessorFactory } from "./factories/ProcessorFactory.js";
import { WatermarkDecorator } from "./Processors/WatermarkDecorators.js";

import { createInterface } from "readline";
import { existsSync, readFileSync, writeFileSync } from "fs";
import * as path from "path";

import { ProcessingContext } from "./Strategies/ProcessingContext.js";
import { HighQualityProcessingStrategy } from "./Strategies/HighQualityProcessingStrategy.js";
import { CompressedProcessingStrategy } from "./Strategies/CompressedProcessingStrategy.js";
import { FastProcessingStrategy } from "./Strategies/FastProcessingStrategy.js";

import { IProcessingNotifier } from "./Observes/IProcessingNotifier.js";
import { ConsoleLoggerObserver } from "./Observes/ConsoleLoggerObserver.js";

function detectDocumentType(filePath: string): DocumentType {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === ".pdf") return DocumentType.PDF;
    if (ext === ".doc" || ext === ".docx") return DocumentType.WORD;
    if (ext === ".xls" || ext === ".xlsx" || ext === ".csv") return DocumentType.EXCEL;
    if ([".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) return DocumentType.IMAGE;

    return DocumentType.WORD;
}

function swapFiles(filePathA: string, filePathB: string): void {
    const pathA = path.resolve(filePathA);
    const pathB = path.resolve(filePathB);

    const contentA = readFileSync(pathA);
    const contentB = readFileSync(pathB);

    writeFileSync(pathA, contentB);
    writeFileSync(pathB, contentA);
}

const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
});

function ask(question: string): Promise<string> {
    return new Promise((resolve) => rl.question(question, resolve));
}

async function processSingleFile(
    rawFileName: string,
    id: number,
    notifier: IProcessingNotifier
    ): Promise<string | null> {
    const cleanFileName = rawFileName.trim().replace(/^["']|["']$/g, "");
    if (!cleanFileName) {
        console.log("Please enter a valid file name");
        return null;
    }

    const filePath = path.resolve(process.cwd(), cleanFileName);
    if (!existsSync(filePath)) {
        console.log(`File not found: ${cleanFileName}`);
        return null;
    }

    console.log("File Found Successfully");
    const fileContent = readFileSync(filePath);
    console.log("File loaded successfully");
    console.log("File size:", fileContent.length);

    const document = {
        id,
        name: path.basename(filePath),
        type: detectDocumentType(filePath),
        size: fileContent.length,
    };

    notifier.notify(`Processing started for: ${document.name}`);

    const processor = ProcessorFactory.getProcessor(document.type);
    const decoratedProcessor = new WatermarkDecorator(processor, "Checked Successfully", filePath);
    await decoratedProcessor.process(document);

    const context = new ProcessingContext(new FastProcessingStrategy());
    context.executeStrategy();

    context.setStrategy(new HighQualityProcessingStrategy());
    context.executeStrategy();

    context.setStrategy(new CompressedProcessingStrategy());
    context.executeStrategy();

    notifier.notify(`Processing completed successfully for: ${document.name}`);

    return filePath;
    }

    
    async function main() {
        const notifier = new IProcessingNotifier();
        const consoleObserver = new ConsoleLoggerObserver();
        notifier.subscribe(consoleObserver);

        let id = 1;

        try {
            while (true) {
                const fileName = await ask("Enter file name: ");

                const filePath = await processSingleFile(
                    fileName,
                    id,
                    notifier
                );

                if (!filePath) {
                    console.log("Processing failed. Try again.");
                    continue;
                }

                console.log("File watermarked successfully!");

                const answer = await ask(
                    "Do you want to process another file? (yes/no): "
                );

                if (answer.trim().toLowerCase() !== "yes") {
                    break;
                }

                id++;
            }
        } finally {
            rl.close();
        }
}

main();



/*console.log("===  Documents ====");
console.log(documents)

console.log("===  Processing Jobs ====");
console.log(processingJobs)


documents.forEach((document) => {
    console.log(document.name);
    console.log(document.size);
    
    console.log(DocumentType[document.type]);
})

console.log("----- Large Documents ------")
const LargeDocument = documents.filter((document) => document.size > 400)
console.log(LargeDocument)

console.log("----- Documents Names------")
const DocumentNames = documents.map((document) => {
    return document.name;
})
console.log(DocumentNames);


const pdfProcessor = new PDFProcessor();
pdfProcessor.process(documents[0]!);

const wordProcessor = new WordProcessor();
wordProcessor.process(documents[2]!);

const imageProcessor = new ImageProcessor();
imageProcessor.process(documents[3]!);

const excelProcessor = new ExcelProcessor();
excelProcessor.process(documents[1]!);

console.log ("------ Factory Test ------")

documents.forEach((document) =>{
    const processor = ProcessorFactory.getProcessor(document.type);
    processor.process(document);
})*/