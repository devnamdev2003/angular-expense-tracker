import { AmountEyeComponent } from '../../amount-eye/amount-eye.component';
import { Component, ElementRef, EventEmitter, HostListener, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WishlistService, Wishlist, WishlistPriority } from '../../../service/localStorage/wishlist.service';
import { UserService } from '../../../service/localStorage/user.service';
import { ConfigService } from '../../../service/config/config.service';
import { BackNavigationService } from '../../../service/navigation/back-navigation.service';
import { netSaved } from '../../../service/localStorage/wishlist-plan.util';
import { WishlistDetailComponent } from './wishlist-detail.component';
import { WishlistFormComponent } from './wishlist-form.component';
import { WishlistSavingFormComponent } from './wishlist-saving-form.component';
import { PRIORITIES, priorityMeta } from './wishlist-ui';

type WishlistFilter = 'all' | 'pending' | 'purchased';
type WishlistSort = 'priority_desc' | 'priority_asc' | 'amount_desc' | 'amount_asc' | 'date';
type WishlistView = 'list' | 'detail' | 'form' | 'saving';

/** State stored in the browser history for the full-page screens. */
interface WishlistHistoryState {
  wl: 'detail' | 'form' | 'saving';
  /** Wish id (null = new wish) */
  id: string | null;
  /** Savings entry id (only for the 'saving' screen; null = new entry) */
  sid?: string | null;
  /** How many history entries this component has pushed so far */
  depth: number;
}

/**
 * Wishlist tab of the Financial Dashboard.
 *
 * Shows the list of wishes. Tapping a wish opens a full-page details screen, and
 * adding / editing a wish opens a full-page form. Adding / editing money for a wish
 * opens a pop-up over the details page. All of these use the browser history, so the
 * phone's back button (or the top-bar back arrow) goes back one step (or closes the
 * pop-up) instead of closing the app.
 */
@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [AmountEyeComponent, CommonModule, DecimalPipe, FormsModule, WishlistDetailComponent, WishlistFormComponent, WishlistSavingFormComponent],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit, OnDestroy {

  /** Emits true while a full-page screen (details / form) is open. */
  @Output() subViewChange = new EventEmitter<boolean>();

  /** The details page (it stays on screen behind the add / edit money pop-up) */
  @ViewChild(WishlistDetailComponent) detailPage?: WishlistDetailComponent;

  /* ---------- Page state ---------- */
  view: WishlistView = 'list';
  /** Wish shown on the details / edit screen (null = new wish) */
  activeId: string | null = null;
  /** Savings entry shown on the add / edit money screen (null = new entry) */
  activeSavingId: string | null = null;
  /** Number of history entries pushed by this component */
  private depth = 0;
  private readonly backHandler = () => this.goBack();

  /* ---------- List state ---------- */
  items: Wishlist[] = [];
  displayItems: Wishlist[] = [];
  filter: WishlistFilter = 'all';
  sortOrder: WishlistSort = 'priority_desc';
  currency = '';
  todayDateStr = '';

  /* ---------- Summary ---------- */
  totalPending = 0;
  totalPurchased = 0;
  pendingCount = 0;
  purchasedCount = 0;
  /** Money saved toward pending wishes (never more than each wish's price) */
  totalSaved = 0;
  stillNeeded = 0;
  fundedPercentage = 0;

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

  readonly priorities = PRIORITIES;

  constructor(
    private wishlistService: WishlistService,
    private userService: UserService,
    private configService: ConfigService,
    private backNavigation: BackNavigationService,
    private host: ElementRef<HTMLElement>
  ) {
    this.todayDateStr = this.configService.getLocalTime().split('T')[0];
    this.currency = this.userService.getValue<string>('currency') || '';
  }

  ngOnInit(): void {
    // Drop a stale entry left over from a previous page load (e.g. after a refresh)
    if (this.hasHistory() && (window.history.state as WishlistHistoryState | null)?.wl) {
      window.history.replaceState(null, '', window.location.href);
    }
    this.refreshData();
  }

  ngOnDestroy(): void {
    this.backNavigation.unregister(this.backHandler);
    // Leaving the tab while a full-page screen is open: remove the entries we added
    if (this.depth > 0 && this.hasHistory()) {
      window.history.go(-this.depth);
    }
  }

  /* =====================  Navigation (history)  ===================== */

  private hasHistory(): boolean {
    return typeof window !== 'undefined' && !!window.history;
  }

  openDetail(id: string): void { this.push('detail', id); }

  openForm(id: string | null): void { this.push('form', id); }

  /** Opens the add / withdraw money pop-up of a wish (or edits one entry when `savingId` is given). */
  openSavingForm(wishId: string, savingId: string | null = null): void { this.push('saving', wishId, savingId); }

  /** Goes back one screen. Falls back to the list if there is no history entry to pop. */
  goBack(): void {
    if (this.depth > 0 && this.hasHistory()) {
      window.history.back();
    } else {
      this.setView('list', null);
    }
  }

  private push(view: 'detail' | 'form' | 'saving', id: string | null, sid: string | null = null): void {
    if (!this.hasHistory()) { this.setView(view, id, sid); return; }
    this.depth++;
    const state: WishlistHistoryState = { wl: view, id, sid, depth: this.depth };
    window.history.pushState(state, '', window.location.href);
    this.setView(view, id, sid);
  }

  /** Does the wish (and the savings entry, if given) of a history state still exist? */
  private stateIsValid(st: WishlistHistoryState | null): boolean {
    if (!st?.wl) return false;
    if (st.wl === 'form' && st.id === null) return true; // new wish
    const item = this.wishlistService.getById(st.id ?? '');
    if (!item) return false;
    if (st.wl === 'saving' && st.sid) return item.savings.some(s => s.saving_id === st.sid);
    return true;
  }

  /** Browser / phone back (or forward) button. */
  @HostListener('window:popstate', ['$event'])
  onPopState(event: PopStateEvent): void {
    const st = event.state as WishlistHistoryState | null;
    const valid = this.stateIsValid(st);
    if (valid && st) {
      this.depth = st.depth ?? 1;
      this.setView(st.wl, st.id, st.sid ?? null);
    } else {
      this.depth = 0;
      this.setView('list', null);
    }
  }

  private setView(view: WishlistView, id: string | null, sid: string | null = null): void {
    // The money pop-up opens over the details page, so keep the scroll position when moving between them
    const keepScroll = view === 'saving' || (this.view === 'saving' && view === 'detail');
    this.view = view;
    this.activeId = id;
    this.activeSavingId = sid;
    if (view === 'list') {
      this.backNavigation.unregister(this.backHandler);
      this.refreshData();
    } else {
      // The top-bar back arrow should also go back one screen
      this.backNavigation.register(this.backHandler);
    }
    this.subViewChange.emit(view !== 'list');
    if (!keepScroll) this.scrollToTop();
  }

  private scrollToTop(): void {
    if (typeof window === 'undefined') return;
    setTimeout(() => this.host.nativeElement.scrollIntoView?.({ block: 'start' }), 0);
  }

  /* ---------- Events from the full-page screens ---------- */

  onFormSaved(e: { id: string; isNew: boolean }): void {
    if (e.isNew && this.hasHistory()) {
      // Replace the "new wish" entry with the new wish's details, so Back goes to the list
      const state: WishlistHistoryState = { wl: 'detail', id: e.id, depth: this.depth };
      window.history.replaceState(state, '', window.location.href);
      this.setView('detail', e.id);
    } else if (e.isNew) {
      this.setView('detail', e.id);
    } else {
      this.goBack(); // back to the details screen (it reloads the saved data)
    }
  }

  /** The add / edit money pop-up saved something: refresh the page behind it and close the pop-up. */
  onSavingSaved(): void {
    this.detailPage?.reload();
    this.goBack();
  }

  onWishDeleted(): void {
    this.goBack();
  }

  /* =====================  List  ===================== */

  /** Reloads items from storage and recalculates the summary. */
  refreshData(): void {
    this.todayDateStr = this.configService.getLocalTime().split('T')[0];
    this.items = this.wishlistService.getAll();

    const pending = this.items.filter(i => !i.is_purchased);
    const purchased = this.items.filter(i => i.is_purchased);

    this.pendingCount = pending.length;
    this.purchasedCount = purchased.length;
    this.totalPending = pending.reduce((a, i) => a + Number(i.price || 0), 0);
    this.totalPurchased = purchased.reduce((a, i) => a + Number(i.price || 0), 0);

    this.totalSaved = pending.reduce((a, i) => a + Math.min(Math.max(this.savedOf(i), 0), Number(i.price || 0)), 0);
    this.stillNeeded = Math.max(this.totalPending - this.totalSaved, 0);
    this.fundedPercentage = this.totalPending > 0 ? Math.min((this.totalSaved / this.totalPending) * 100, 100) : 0;

    this.applyFilter();
  }

  /** Net money saved for one wish. */
  savedOf(item: Wishlist): number {
    return netSaved(item.savings);
  }

  /** Saved progress of one wish (0–100) for the thin bar on its card. */
  progressOf(item: Wishlist): number {
    const price = Number(item.price || 0);
    return price > 0 ? Math.min((Math.max(this.savedOf(item), 0) / price) * 100, 100) : 0;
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
    return priorityMeta(p);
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

  /* ---------- Quick actions on a list card ---------- */

  togglePurchased(item: Wishlist, event: Event): void {
    event.stopPropagation();
    this.wishlistService.setPurchased(item.wishlist_id, !item.is_purchased, this.todayDateStr);
    this.refreshData();
  }

  deleteItem(item: Wishlist, event: Event): void {
    event.stopPropagation();
    const saved = this.savedOf(item);
    const back = saved > 0
      ? ` The ${this.currency}${saved.toLocaleString('en-IN', { maximumFractionDigits: 0 })} you saved will be returned to your income balance.`
      : '';
    if (confirm(`Delete "${item.name}"?${back}`)) {
      this.wishlistService.delete(item.wishlist_id);
      this.refreshData();
    }
  }
}
