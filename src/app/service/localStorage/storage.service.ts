import { Injectable } from '@angular/core';

/**
 * Schema interface for local storage items.
 * Defines a generic structure for syncing data with default values.
 */
export interface Schema {
  /** Key-value pairs representing item properties */
  [key: string]: any;
}

/**
 * Service for managing LocalStorage data in a structured and schema-compliant way.
 *
 * Features:
 * - Provides helper methods to get and update local storage items.
 */
@Injectable({
  providedIn: 'root',
})
export class StorageService {

  /** LocalStorage key for categories */
  private readonly categoryKey = 'categories';

  /** LocalStorage key for expenses */
  private readonly expenseKey = 'expenses';

  /** LocalStorage key for salary */
  private readonly salaryKey = 'salary';

  /** LocalStorage key for user settings */
  private readonly userKey = 'user';

  /** LocalStorage key for user Liked songs */
  private readonly userLikedSongsKey = 'user_liked_songs';

  /** LocalStorage key for goals */
  private readonly goalKey = 'goals';

  /** LocalStorage key for savings */
  private readonly savingsKey = 'savings';

  private readonly wishlistKey = 'wishlist'

  /** Schema for categories */
  private readonly categorySchema: Schema = {
    category_id: "",
    name: "",
    icon: "",
    color: "",
    is_active: "",
    user_id: ""
  };

  /** Schema for expenses */
  private readonly expenseSchema: Schema = {
    expense_id: "",
    category_id: "",
    amount: "",
    date: "",
    location: "",
    note: "",
    payment_mode: "",
    payment_source_id: null,
    source_deducted: false,
    time: "",
    isExtraSpending: false
  };

  /** Schema for user */
  private readonly userSchema: Schema = {
    id: "",
    user_name: "",
    last_backup: "",
    theme_mode: "dark",
    currency: "₹",
    app_version: "0",
    is_app_updated: true,
    is_show_heatmap: false,
    has_music_url_access: false,
    has_ai_access: false,
    rose_amount: 1000,
    emerald_amount: 500,
    ai_key: null,
    is_budget_radio_clicked: false,
    graph_type: 1,
    graph_view_type: "month",
    salary_view_mode: "salary",
    is_backup_enable: false,
    bank_accounts: [],
    hide_amounts: false,
  };

  /** Schema for salary */
  private readonly salarySchema: Schema = {
    salary_id: "",
    amount: 0,
    month: "",
    date: "",
    budget: 0,
    note: "",
    viewMode: "salary",
    source: "salary",
  }

  /** Schema for Liked song */
  private readonly likedSongSchema: Schema = {
    song_id: '',
    song_name: '',
    year: '',
    duration: 0,
    language: '',
    copyright: '',
    albumName: '',
    artistName: '',
    image: '',
    downloadUrl: '',
    isLiked: false,
  };

  /** Schema for goals */
  private readonly goalSchema: Schema = {
    goal_id: "",
    goal_name: "",
    target_amount: 0,
    start_date: "",
    target_date: "",
    note: ""
  };

  /** Schema for savings */
  private readonly savingsSchema: Schema = {
    saving_id: "",
    amount: 0,
    date: "",
    note: "",
    is_from_income: false
  };

  /** Schema for wishlist items */
  private readonly wishlistSchema: Schema = {
    wishlist_id: "",
    name: "",
    price: 0,
    priority: "medium",
    note: "",
    date_added: "",
    target_date: "",
    monthly_plan: 0,
    savings: [],
    is_purchased: false,
    purchased_date: ""
  };

  /**
   * Retrieves all categories from localStorage.
   *
   * @returns Array of category objects.
   */
  getAllCategories(): any[] {
    return JSON.parse(localStorage.getItem(this.categoryKey) || '[]');
  }

  /**
   * Retrieves all salaries from localStorage.
   *
   * @returns Array of salary objects.
   */
  getAllSalaries(): any[] {
    return JSON.parse(localStorage.getItem(this.salaryKey) || '[]');
  }

  /**
   * Retrieves user data from localStorage.
   *
   * @returns User object.
   */
  getUser(): any {
    return JSON.parse(localStorage.getItem(this.userKey) || '{}');
  }

  /**
   * Retrieves all expenses from localStorage.
   *
   * @returns Array of expense objects.
   */
  getAllExpenses(): any[] {
    return JSON.parse(localStorage.getItem(this.expenseKey) || '[]');
  }

  /**
   * Retrieves all liked songs from localStorage.
   *
   * @returns Array of liked songs objects.
   */
  getAllSongs(): any[] {
    return JSON.parse(localStorage.getItem(this.userLikedSongsKey) || '[]');
  }

  getAllGoals(): any[] {
    return JSON.parse(localStorage.getItem(this.goalKey) || '[]');
  }

  getAllSavings(): any[] {
    return JSON.parse(localStorage.getItem(this.savingsKey) || '[]');
  }

  getAlWishlist(): any[] {
    return JSON.parse(localStorage.getItem(this.wishlistKey) || '[]');
  }

  /** Returns the localStorage key used for categories */
  getCategoryKey(): string { return this.categoryKey; }

  /** Returns the localStorage key used for expenses */
  getExpenseKey(): string { return this.expenseKey; }

  /** Returns the localStorage key used for salaries */
  getSalaryKey(): string { return this.salaryKey; }

  /** Returns the localStorage key used for user */
  getUserKey(): string { return this.userKey; }

  /** Returns the localStorage key used for user liked songs */
  getUserLikedSongsKey(): string { return this.userLikedSongsKey; }

  getGoalKey(): string { return this.goalKey; }

  getSavingsKey(): string { return this.savingsKey; }

  getWishlistKey(): string { return this.wishlistKey; }

  /**
   * Updates the categories in localStorage.
   *
   * @param categories Array of categories to save.
   */
  updateCategories(categories: any[]): void {
    localStorage.setItem(this.categoryKey, JSON.stringify(categories));
  }

  /**
   * Updates the salaries in localStorage.
   *
   * @param salaries Array of salaries to save.
   */
  updateSalarys(salarys: any[]): void {
    localStorage.setItem(this.salaryKey, JSON.stringify(salarys));
  }

  /**
   * Updates the user data in localStorage.
   *
   * @param user User object to save.
   */
  updateUser(user: any): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  updateGoals(goals: any[]): void {
    localStorage.setItem(this.goalKey, JSON.stringify(goals));
  }

  updateSavings(savings: any[]): void {
    localStorage.setItem(this.savingsKey, JSON.stringify(savings));
  }

  updateWishlist(wishlist: any[]): void {
    localStorage.setItem(this.wishlistKey, JSON.stringify(wishlist));
  }

  /** Returns the schema for categories
   * 
   * @returns Schema object for categories
   */
  getcategorySchema(): Schema {
    return this.categorySchema;
  }

  /** Returns the schema for expenses
   * 
   * @returns Schema object for expenses  
   */
  getexpenseSchema(): Schema {
    return this.expenseSchema;
  }

  /** Returns the schema for user 
   * 
   * @returns Schema object for user
  */
  getuserSchema(): Schema {
    return this.userSchema;
  }

  /** Returns the schema for salaries 
   * 
   * @returns Schema object for  salaries
  */
  getsalarySchema(): Schema {
    return this.salarySchema;
  }

  /** Returns the schema for liked songs 
   * 
   * @returns Schema object for Liked Song
  */
  getlikedSongSchema(): Schema {
    return this.likedSongSchema;
  }

  getGoalSchema(): Schema {
    return this.goalSchema;
  }

  getSavingsSchema(): Schema {
    return this.savingsSchema;
  }

  getWishlistSchema(): Schema {
    return this.wishlistSchema;
  }

  resetAllData(): void {
    const categories = this.getAllCategories();
    const defaultCategories = categories.filter(
      (cat: any) => cat.user_id === "0"
    );
    localStorage.setItem(this.categoryKey, JSON.stringify(defaultCategories));
    localStorage.setItem(this.expenseKey, JSON.stringify([]));
    localStorage.setItem(this.salaryKey, JSON.stringify([]));
    localStorage.setItem(this.userKey, JSON.stringify(this.userSchema));
    localStorage.setItem(this.userLikedSongsKey, JSON.stringify([]));
    localStorage.setItem(this.goalKey, JSON.stringify([]));
    localStorage.setItem(this.savingsKey, JSON.stringify([]));
    localStorage.setItem(this.wishlistKey, JSON.stringify([]));
  }
}
