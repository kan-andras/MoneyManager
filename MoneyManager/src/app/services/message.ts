import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Msg } from '../interfaces/message';

@Injectable({
    providedIn: 'root',
})
export class MessageService {
    private messageSubject = new BehaviorSubject<Msg | null>(null);
    message$ = this.messageSubject.asObservable();
    private clearTimeoutId?: ReturnType<typeof setTimeout>;

    show(type: Msg['type'], title: string, message: string, icon?: string) {
        this.cancelAutoClear();
        this.messageSubject.next({ type, title, message, icon });
        this.clearTimeoutId = setTimeout(() => {
            this.clearTimeoutId = undefined;
            this.messageSubject.next(null);
        }, 4000);
    }

    clear() {
        this.cancelAutoClear();
        this.messageSubject.next(null);
    }

    private cancelAutoClear() {
        if (this.clearTimeoutId !== undefined) {
            clearTimeout(this.clearTimeoutId);
            this.clearTimeoutId = undefined;
        }
    }
} 
