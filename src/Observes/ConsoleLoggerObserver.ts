import type { IProcessingObserver } from "./IProcessingObserves.js";

export class ConsoleLoggerObserver implements IProcessingObserver {
    update(message: string): void {
        console.log(`Notification: ${message}`);
    }   
}