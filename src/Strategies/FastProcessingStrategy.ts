import type { IProcessingStrategy } from "./IProcessingStrategy.js";

export class FastProcessingStrategy implements IProcessingStrategy {
   
    process(): void {
        console.log("Fast processing strategy selected.");
    }
}
