import type { IProcessingStrategy } from "./IProcessingStrategy.js";

export class CompressedProcessingStrategy implements IProcessingStrategy { 
    process(): void {
        console.log("Compressed processing strategy selected.");
    }
}