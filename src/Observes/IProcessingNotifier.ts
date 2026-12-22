import type {IProcessingObserver} from "./IProcessingObserves.js";

export class IProcessingNotifier {  
    private observers: IProcessingObserver[] = [];

    subscribe(observer: IProcessingObserver): void{
        this.observers.push(observer);
    };

    unsubscribe(observer: IProcessingObserver): void{
        this.observers = this.observers.filter(
            item => item !== observer
        );
    }

    notify(message: string): void{
        this.observers.forEach(observer => observer.update(message));
    }
}