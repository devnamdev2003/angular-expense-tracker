import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WishlistService, Wishlist, WishlistPriority } from '../../../service/localStorage/wishlist.service';
import { SavingsService } from '../../../service/localStorage/savings.service';
import { UserService } from '../../../service/localStorage/user.service';
import { ConfigService } from '../../../service/config/config.service';

type WishlistFilter = 'all' | 'pending' | 'purchased';
type WishlistSort = 'priority_desc' | 'priority_asc' | 'amount_desc' | 'amount_asc' | 'date';

/**
 * Wishlist tab of the Financial Dashboard.
 * Lets the user keep a list of things they want to buy, prioritise them,
 * see how much of the pending total their savings already cover,
 * and tick items off once purchased.
 */
@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {

  /** All wishlist items (newest first) */
  items: Wishlist[] = [];

  /** Items shown after the filter chip is applied (pending first, then by priority) */
  displayItems: Wishlist[] = [];

  /** Active filter chip */
  filter: WishlistFilter = 'all';

  /** Active sort order */
  sortOrder: WishlistSort = 'priority_desc';

  /** Max characters allowed in the description */
  readonly noteMaxLength = 500;

  /** Currency symbol/code configured by the user */
  currency = '';

  /** Modal state */
  showModal = false;
  editingId: string | null = null;
  formSubmitted = false;
  form: Partial<Wishlist> = {};
  todayDateStr = '';

  /** Dashboard stats */
  totalPending = 0;
  totalPurchased = 0;
  pendingCount = 0;
  purchasedCount = 0;
  highPriorityCount = 0;
  totalSavings = 0;
  fundedPercentage = 0;
  stillNeeded = 0;

  readonly filters: { key: WishlistFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'purchased', label: 'Bought' }
  ];

  readonly sortOptions: { key: WishlistSort; label: string }[] = [
    { key: 'priority_desc', label: 'Priority: High → Low' },
    { key: 'priority_asc', label: 'Priority: Low → High' },
    { key: 'amount_desc', label: 'Amount: High → Low' },
    { key: 'amount_asc', label: 'Amount: Low → High' },
    { key: 'date', label: 'Nearest target date' }
  ];

  readonly priorities: { key: WishlistPriority; label: string; icon: string; badge: string; dot: string; tile: string }[] = [
    { key: 'high', label: 'High', icon: 'fa-fire', badge: 'bg-red-500/10 text-red-500 border-red-500/20', dot: 'border-red-500', tile: 'bg-red-500/10 text-red-500' },
    { key: 'medium', label: 'Medium', icon: 'fa-bolt', badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20', dot: 'border-amber-500', tile: 'bg-amber-500/10 text-amber-500' },
    { key: 'low', label: 'Low', icon: 'fa-leaf', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', dot: 'border-emerald-500', tile: 'bg-emerald-500/10 text-emerald-500' }
  ];

  constructor(
    private wishlistService: WishlistService,
    private savingsService: SavingsService,
    private userService: UserService,
    private configService: ConfigService
  ) {
    this.todayDateStr = this.configService.getLocalTime().split('T')[0];
    this.currency = this.userService.getValue<string>('currency') || '';
  }

  ngOnInit(): void {
    this.refreshData();
  }

  /** Reloads items from storage and recalculates every stat. */
  refreshData(): void {
    this.todayDateStr = this.configService.getLocalTime().split('T')[0]; // keep 'today' fresh if the app stays open
    this.items = this.wishlistService.getAll();

    const pending = this.items.filter(i => !i.is_purchased);
    const purchased = this.items.filter(i => i.is_purchased);

    this.pendingCount = pending.length;
    this.purchasedCount = purchased.length;
    this.highPriorityCount = pending.filter(i => i.priority === 'high').length;
    this.totalPending = pending.reduce((a, i) => a + Number(i.price || 0), 0);
    this.totalPurchased = purchased.reduce((a, i) => a + Number(i.price || 0), 0);

    this.totalSavings = Math.max(this.savingsService.getTotalSavings(), 0);
    this.fundedPercentage = this.totalPending > 0
      ? Math.min((this.totalSavings / this.totalPending) * 100, 100)
      : (this.pendingCount === 0 ? 0 : 100);
    this.stillNeeded = Math.max(this.totalPending - this.totalSavings, 0);

    this.applyFilter();
  }

  /** Number of items behind each filter tab. */
  filterCount(f: WishlistFilter): number {
    if (f === 'pending') return this.pendingCount;
    if (f === 'purchased') return this.purchasedCount;
    return this.items.length;
  }

  setSort(s: WishlistSort): void {
    this.sortOrder = s;
    this.applyFilter();
  }

  setFilter(f: WishlistFilter): void {
    this.filter = f;
    this.applyFilter();
  }

  private applyFilter(): void {
    const rank: Record<WishlistPriority, number> = { high: 0, medium: 1, low: 2 };
    let list = this.items;
    if (this.filter === 'pending') list = list.filter(i => !i.is_purchased);
    if (this.filter === 'purchased') list = list.filter(i => i.is_purchased);

    // Pending items always come before purchased ones, then the chosen sort applies
    const byDate = (x: Wishlist, y: Wishlist) =>
      (x.target_date || '9999-12-31').localeCompare(y.target_date || '9999-12-31');
    const byPriority = (x: Wishlist, y: Wishlist) =>
      this.sortOrder === 'priority_asc' ? rank[y.priority] - rank[x.priority] : rank[x.priority] - rank[y.priority];
    const byAmount = (x: Wishlist, y: Wishlist) =>
      this.sortOrder === 'amount_asc' ? Number(x.price) - Number(y.price) : Number(y.price) - Number(x.price);

    const compare = (x: Wishlist, y: Wishlist): number => {
      switch (this.sortOrder) {
        case 'amount_desc':
        case 'amount_asc': return byAmount(x, y) || byPriority(x, y) || byDate(x, y);
        case 'date': return byDate(x, y) || byPriority(x, y);
        default: return byPriority(x, y) || byDate(x, y);
      }
    };

    this.displayItems = [...list].sort((x, y) =>
      Number(x.is_purchased) - Number(y.is_purchased) || compare(x, y)
    );
  }

  priorityMeta(p: WishlistPriority) {
    return this.priorities.find(x => x.key === p) || this.priorities[1];
  }

  /** Whole days from today until the item's target date (negative = overdue, null = no date). */
  daysLeft(item: Wishlist): number | null {
    if (!item.target_date) return null;
    const t = new Date(item.target_date);
    const n = new Date(this.todayDateStr);
    if (isNaN(t.getTime()) || isNaN(n.getTime())) return null;
    return Math.round((t.getTime() - n.getTime()) / 86400000);
  }

  /** Short label such as "5 days left", "Due today" or "Overdue by 3 days". */
  deadlineLabel(item: Wishlist): string {
    const d = this.daysLeft(item);
    if (d === null) return '';
    if (d < 0) return `Overdue by ${-d} day${d === -1 ? '' : 's'}`;
    if (d === 0) return 'Due today';
    return `${d} day${d === 1 ? '' : 's'} left`;
  }

  /** Colour classes for the deadline badge. */
  deadlineClass(item: Wishlist): string {
    const d = this.daysLeft(item);
    if (d === null) return '';
    if (d < 0) return 'text-red-500';
    if (d <= 7) return 'text-amber-500';
    return 'opacity-70';
  }

  /* ---------- Form validation ---------- */

  get nameError(): string | null {
    const n = (this.form.name || '').trim();
    if (!n) return 'Item name is required.';
    if (n.length > 50) return 'Item name cannot exceed 50 characters.';
    return null;
  }

  get priceError(): string | null {
    const p = Number(this.form.price);
    if (!this.form.price || isNaN(p) || p <= 0) return 'Price must be greater than zero.';
    if (p > 100000000) return 'Price cannot exceed 100,000,000.';
    return null;
  }

  get targetDateError(): string | null {
    const t = this.form.target_date;
    if (!t) return null; // optional
    if (isNaN(new Date(t).getTime())) return 'Enter a valid target date.';
    // Only block past dates when the date is new/changed, so old items stay editable
    const original = this.editingId ? this.items.find(i => i.wishlist_id === this.editingId)?.target_date : '';
    if (t < this.todayDateStr && t !== original) return 'Target date cannot be in the past.';
    return null;
  }

  get noteError(): string | null {
    if (this.form.note && this.form.note.length > this.noteMaxLength) return `Description cannot exceed ${this.noteMaxLength} characters.`;
    return null;
  }

  get isFormValid(): boolean {
    return !this.nameError && !this.priceError && !this.targetDateError && !this.noteError;
  }

  /* ---------- Actions ---------- */

  saveItem(): void {
    this.formSubmitted = true;
    if (!this.isFormValid) return;

    const data = {
      name: (this.form.name || '').trim(),
      price: Number(this.form.price),
      priority: (this.form.priority || 'medium') as WishlistPriority,
      note: (this.form.note || '').trim(),
      date_added: this.form.date_added || this.todayDateStr,
      target_date: this.form.target_date || '',
      is_purchased: this.form.is_purchased || false,
      purchased_date: this.form.purchased_date || ''
    };

    if (this.editingId) {
      this.wishlistService.update(this.editingId, data);
    } else {
      this.wishlistService.add(data);
    }
    this.closeModal();
    this.refreshData();
  }

  togglePurchased(item: Wishlist, event: Event): void {
    event.stopPropagation();
    this.wishlistService.setPurchased(item.wishlist_id, !item.is_purchased, this.todayDateStr);
    this.refreshData();
  }

  deleteItem(id: string, event?: Event): void {
    event?.stopPropagation();
    if (confirm('Remove this item from your wishlist?')) {
      this.wishlistService.delete(id);
      this.closeModal();
      this.refreshData();
    }
  }

  /* ---------- Modal control ---------- */

  openAddModal(): void {
    this.todayDateStr = this.configService.getLocalTime().split('T')[0];
    this.formSubmitted = false;
    this.editingId = null;
    this.form = { name: '', price: undefined, priority: 'medium', note: '', target_date: '' };
    this.showModal = true;
  }

  editItem(item: Wishlist): void {
    this.formSubmitted = false;
    this.editingId = item.wishlist_id;
    this.form = { ...item };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.formSubmitted = false;
    this.editingId = null;
  }
}
