import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { WishlistService, Wishlist, WishlistSaving } from '../../../service/localStorage/wishlist.service';
import { UserService } from '../../../service/localStorage/user.service';
import { ConfigService } from '../../../service/config/config.service';
import { IncomeBalanceService } from '../../../service/localStorage/income-balance.service';
import { ToastService } from '../../../service/toast/toast.service';
import {
  MonthGroup, addMonths, groupByMonth, monthDiff, monthKey, monthLabel,
  monthsToFinish, netSaved
} from '../../../service/localStorage/wishlist-plan.util';
import { fmtMoney, priorityMeta } from './wishlist-ui';

interface StatusChip { label: string; icon: string; cls: string; }

const GREEN = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
const AMBER = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
const RED = 'bg-red-500/10 text-red-500 border-red-500/20';
const PINK = 'bg-pink-500/10 text-pink-500 border-pink-500/20';

const round2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Full-page details of one wish: progress, this month's savings, the savings history
 * and the wish details. Adding / editing money happens on a separate full-page form
 * (opened with the + button / the edit icon of an entry).
 *
 * Money saved for a wish is deducted from the income balance automatically
 * (see IncomeBalanceService / the Income tab).
 */
@Component({
  selector: 'app-wishlist-detail',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe],
  templateUrl: './wishlist-detail.component.html'
})
export class WishlistDetailComponent implements OnInit {

  /** Id of the wish to show */
  @Input({ required: true }) wishId!: string;

  /** The user wants to edit this wish */
  @Output() edit = new EventEmitter<void>();

  /** The wish was deleted – the parent should leave this page */
  @Output() deleted = new EventEmitter<void>();

  /** The user wants to add / withdraw money */
  @Output() addSaving = new EventEmitter<void>();

  /** The user wants to edit one savings entry (emits its id) */
  @Output() editSaving = new EventEmitter<string>();

  currency = '';
  today = '';
  currentMonthLabel = '';

  item: Wishlist | null = null;

  /* ---- numbers shown on the page ---- */
  saved = 0;
  remaining = 0;
  percent = 0;
  thisMonth = 0;
  /** Progress of this month's savings against the monthly plan (0–100) */
  monthPercent = 0;
  timeLeft = '—';
  available = 0;
  groups: MonthGroup[] = [];
  statusChip: StatusChip | null = null;

  constructor(
    private wishlistService: WishlistService,
    private userService: UserService,
    private configService: ConfigService,
    private balanceService: IncomeBalanceService,
    private toastService: ToastService
  ) {
    this.currency = this.userService.getValue<string>('currency') || '';
  }

  ngOnInit(): void {
    this.reload();
  }

  /** Reads the wish again from storage and recalculates everything shown on the page. */
  reload(): void {
    this.today = this.configService.getLocalTime().split('T')[0];
    this.currentMonthLabel = monthLabel(monthKey(this.today));

    const item = this.wishlistService.getById(this.wishId) ?? null;
    this.item = item;
    if (!item) return;

    this.saved = netSaved(item.savings);
    this.remaining = Math.max(round2(item.price - this.saved), 0);
    this.percent = item.price > 0 ? Math.min((this.saved / item.price) * 100, 100) : 0;
    this.groups = groupByMonth(item.savings);
    this.thisMonth = Math.max(this.groups.find(g => g.key === monthKey(this.today))?.net ?? 0, 0);
    this.monthPercent = item.monthly_plan > 0 ? Math.min((this.thisMonth / item.monthly_plan) * 100, 100) : 0;
    this.available = this.balanceService.getAvailableBalance();
    this.timeLeft = this.buildTimeLeft(item);
    this.statusChip = this.buildStatus(item);
  }

  /* =====================  Derived text  ===================== */

  priority(item: Wishlist) { return priorityMeta(item.priority); }

  private daysLeft(item: Wishlist): number | null {
    if (!item.target_date) return null;
    const t = new Date(item.target_date).getTime();
    const n = new Date(this.today).getTime();
    if (isNaN(t) || isNaN(n)) return null;
    return Math.round((t - n) / 86400000);
  }

  private buildTimeLeft(item: Wishlist): string {
    const d = this.daysLeft(item);
    if (d === null) return '—';
    if (d < 0) return `Overdue ${-d} ${d === -1 ? 'day' : 'days'}`;
    if (d === 0) return 'Due today';
    return `${d} ${d === 1 ? 'day' : 'days'}`;
  }

  /**
   * Will the monthly plan reach the goal by the target date?
   * true = on track, false = behind, null = cannot tell (no plan / nothing left to save).
   */
  private onTrack(item: Wishlist): boolean | null {
    if (item.is_purchased || this.remaining <= 0) return null;
    const plan = item.monthly_plan;
    const needed = monthsToFinish(this.remaining, plan);
    if (needed === null) return null;
    if (!item.target_date) return true;

    // If this month's plan is already met, the next deposit happens next month
    const offset = this.thisMonth >= plan ? needed : needed - 1;
    const finishKey = addMonths(monthKey(this.today), offset);
    return monthDiff(monthKey(item.target_date), finishKey) <= 0;
  }

  private buildStatus(item: Wishlist): StatusChip | null {
    if (item.is_purchased) return { label: 'Bought', icon: 'fa-bag-shopping', cls: GREEN };
    if (item.price > 0 && this.saved >= item.price) return { label: 'Ready to buy', icon: 'fa-circle-check', cls: GREEN };
    if (item.target_date && item.target_date < this.today) return { label: 'Past target date', icon: 'fa-clock', cls: RED };
    const track = this.onTrack(item);
    if (track !== null) {
      return track
        ? { label: 'On track', icon: 'fa-chart-line', cls: GREEN }
        : { label: 'Behind plan', icon: 'fa-triangle-exclamation', cls: AMBER };
    }
    if (this.saved > 0) return { label: 'Saving', icon: 'fa-piggy-bank', cls: PINK };
    return null;
  }

  /** Colour for a month header in the history (met the plan / below the plan). */
  monthClass(g: MonthGroup): string {
    const plan = this.item?.monthly_plan || 0;
    if (plan <= 0) return 'opacity-70';
    if (g.net >= plan) return 'text-emerald-500';
    return g.key < monthKey(this.today) ? 'text-amber-500' : 'opacity-70';
  }

  /* =====================  Savings entries  ===================== */

  deleteEntry(e: WishlistSaving): void {
    if (!this.item) return;
    const check = this.wishlistService.canDeleteSaving(this.item.wishlist_id, e.saving_id);
    if (!check.ok) { this.toastService.show(check.reason || 'This entry cannot be removed.', 'error'); return; }
    // Removing a withdrawal takes the money from the income balance again
    if (e.type === 'withdraw' && round2(e.amount) > this.available) {
      this.toastService.show('Not enough income balance to undo this withdrawal.', 'error');
      return;
    }
    const msg = e.type === 'deposit'
      ? `Remove this ${this.currency}${fmtMoney(e.amount)} deposit? The money returns to your income balance.`
      : `Remove this ${this.currency}${fmtMoney(e.amount)} withdrawal? The money is deducted from your income balance again.`;
    if (!confirm(msg)) return;
    this.wishlistService.deleteSaving(this.item.wishlist_id, e.saving_id);
    this.reload();
  }

  /* =====================  Wish actions  ===================== */

  toggleBought(): void {
    if (!this.item) return;
    this.wishlistService.setPurchased(this.item.wishlist_id, !this.item.is_purchased, this.today);
    this.reload();
  }

  deleteWish(): void {
    if (!this.item) return;
    const back = this.saved > 0
      ? ` The ${this.currency}${fmtMoney(this.saved)} you saved will be returned to your income balance.`
      : '';
    if (!confirm(`Delete "${this.item.name}"?${back}`)) return;
    this.wishlistService.delete(this.item.wishlist_id);
    this.deleted.emit();
  }
}
