import { Injectable } from '@angular/core';

/**
 * Lets a screen take over the top-bar back arrow.
 *
 * The app switches sections without changing the URL, so a sub page (for example a
 * wish's detail page) registers a handler here. While it is registered, pressing the
 * back arrow in the top bar runs that handler (go back one page) instead of leaving
 * the whole section.
 */
@Injectable({ providedIn: 'root' })
export class BackNavigationService {
    private handler: (() => void) | null = null;

    /** Registers the handler that should run when the top-bar back arrow is pressed. */
    register(handler: () => void): void {
        this.handler = handler;
    }

    /** Removes the handler (only if it is still the registered one). */
    unregister(handler: () => void): void {
        if (this.handler === handler) this.handler = null;
    }

    /** Runs the registered handler. Returns true when the back press was handled. */
    handleBack(): boolean {
        if (!this.handler) return false;
        this.handler();
        return true;
    }
}
