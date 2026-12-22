import type { IProcessingStrategy } from "./IProcessingStrategy.js";

export class ProcessingContext { 
    
    constructor(private strategy: IProcessingStrategy) {}

    setStrategy(strategy: IProcessingStrategy): void {
        this.strategy = strategy;
    }

    executeStrategy(): void {
            this.strategy.process();  
    }
}