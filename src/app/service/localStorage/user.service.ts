import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

/** A bank account whose balance the user tracks manually. */
export interface BankAccount {
  id: string;
  bank_name: string;
  balance: number;
  /** Bank, Card, UPI Lite or Cash. Older entries have none (Bank). */
  type?: string;
  is_default?: boolean;
  archived?: boolean;
  /** ISO time of the last change. */
  updated_at?: string;
}

/**
 * Interface representing a user profile and application settings.
 */
export interface User {
  /** Unique identifier for the user. */
  id: string;

  /** User's display name. */
  user_name: string;

  /** Timestamp of the last performed backup. */
  last_backup: string;

  /** Preferred theme mode (e.g., light, dark). */
  theme_mode: string;

  /** Preferred currency code (e.g., USD, INR). */
  currency: string;

  /** Application version associated with the user. */
  app_version: string;

  /** Whether the user’s app has been updated to the latest version. */
  is_app_updated: boolean;

  /** Whether to show heatmap on calendar. */
  is_show_heatmap: boolean;

  /** Flag to determine if the user can access music URLs for streaming and downloading. */
  has_music_url_access: boolean;

  /** Flag to determine if the user can access ai ssection for analysis data*/
  has_ai_access: boolean;

  /** Stores the amount associated with the Rose heatmap color */
  rose_amount: number;

  /** Stores the amount associated with the Emerald heatmap color */
  emerald_amount: number;

  /** AI key */
  ai_key: string;

  /** If true, heatmap threshold values are automatically set based on the user's salary otherwise, the user can set them manually. */
  is_budget_radio_clicked: boolean;

  /** Determines whether to show monthly or daily or yearly view. */
  graph_view_type: 'month' | 'day' | 'year';

  /** Graph representation mode received from the parent component. */
  graph_type: number;

  /** User's preferred view mode for salary display. */
  salary_view_mode: 'salary' | 'budget' | 'saving' | 'wishlist';

  /** */
  is_backup_enable: boolean;

  /** Manually maintained bank balances. */
  bank_accounts: BankAccount[];

  /** Mask money amounts on screen. */
  hide_amounts?: boolean;
}

/**
 * Service for managing user data and preferences in local storage.
 * Provides methods to read, update, and persist user settings.
 */
@Injectable({ providedIn: 'root' })
export class UserService {

  /**
   * Creates an instance of UserService.
   *
   * @param storageService Service for handling local storage operations.
   */
  constructor(private storageService: StorageService) {
    this.applyAmountVisibility();
  }

  get hideAmounts(): boolean {
    return !!this.get()['hide_amounts'];
  }

  toggleAmounts(): void {
    this.update('hide_amounts', !this.hideAmounts);
    this.applyAmountVisibility();
  }

  private applyAmountVisibility(): void {
    if (this.isBrowser()) document.documentElement.classList.toggle('amounts-hidden', this.hideAmounts);
  }

  /**
   * Checks if the service is running in a browser environment
   * with access to `localStorage`.
   *
   * @returns {boolean} True if running in the browser, false otherwise.
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  /**
   * Retrieves the current user object from storage.
   *
   * @returns {Record<string, any>} User data object, or empty object if not available.
   */
  get(): Record<string, any> {
    if (!this.isBrowser()) return {};
    return this.storageService.getUser();
  }

  /**
   * Updates a single user property in local storage.
   *
   * @param key The property key to update.
   * @param value The new value to assign.
   */
  update(key: string, value: any): void {
    if (!this.isBrowser()) return;
    const currentSettings = this.get();
    currentSettings[key] = value;
    localStorage.setItem(this.storageService.getUserKey(), JSON.stringify(currentSettings));
  }

  /**
   * Retrieves a specific user property by key.
   *
   * @typeParam T The expected return type of the value.
   * @param key The property key to retrieve.
   * @returns {T | null} The value if it exists, otherwise `null`.
   */
  getValue<T = any>(key: string): T | null {
    const currentSettings = this.get();
    return key in currentSettings ? currentSettings[key] : null;
  }

  /** All payment sources, archived ones included. */
  getPaymentSources(): BankAccount[] {
    return this.getValue<BankAccount[]>('bank_accounts') || [];
  }

  /**
   * Retrieves full user data.
   *
   * @returns {User | {}} The user object, or empty object if not available.
   */
  getUserData(): User | null {
    if (!this.isBrowser()) return null;
    const userData = this.storageService.getUser();
    if (userData) {
      const { ai_key, ...safeUser } = userData;
      return safeUser;
    }
    return null;
  }

  /**
   * Updates the entire user object in local storage.
   *
   * @param user The new user object to save.
   */
  updateUserData(user: User | {}): void {
    if (!this.isBrowser()) return;
    this.storageService.updateUser(user);
  }
}
