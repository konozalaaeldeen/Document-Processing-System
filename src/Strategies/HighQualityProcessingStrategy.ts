import type { IProcessingStrategy } from "./IProcessingStrategy.js";

export class HighQualityProcessingStrategy implements IProcessingStrategy {
    process(): void {
        console.log("High-quality processing strategy selected.");
    }       
}