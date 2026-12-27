import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WishlistService, Wishlist, WishlistSaving, SavingType } from '../../../service/localStorage/wishlist.service';
import { UserService } from '../../../service/localStorage/user.service';
import { ConfigService } from '../../../service/config/config.service';
import { IncomeBalanceService } from '../../../service/localStorage/income-balance.service';
import { ToastService } from '../../../service/toast/toast.service';
import { netSaved } from '../../../service/localStorage/wishlist-plan.util';
import { fmtMoney } from './wishlist-ui';

const round2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Pop-up form (modal) to add money to a wish, withdraw money from it, or edit an existing
 * savings entry. Money added here is deducted from the income balance automatically.
 */
@Component({
  selector: 'app-wishlist-saving-form',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './wishlist-saving-form.component.html',
  styleUrl: './wishlist-saving-form.component.css'
})
export class WishlistSavingFormComponent implements OnInit {

  /** The wish the money belongs to */
  @Input({ required: true }) wishId!: string;

  /** Id of the entry to edit. Leave empty to add a new entry. */
  @Input() savingId: string | null = null;

  /** Fired after the entry was saved */
  @Output() saved = new EventEmitter<void>();

  /** Fired when the user cancels */
  @Output() cancelled = new EventEmitter<void>();

  currency = '';
  today = '';
  item: Wishlist | null = null;
  existing: WishlistSaving | null = null;

  /** Net money currently saved in the wish */
  savedTotal = 0;
  /** Income balance available right now */
  available = 0;

  mode: SavingType = 'deposit';
  entry: { amount: number | null; date: string; note: string } = { amount: null, date: '', note: '' };
  submitted = false;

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
    this.today = this.configService.getLocalTime().split('T')[0];
    this.item = this.wishlistService.getById(this.wishId) ?? null;
    if (!this.item) return;

    this.savedTotal = netSaved(this.item.savings);
    this.available = this.balanceService.getAvailableBalance();

    const existing = this.savingId ? this.item.savings.find(s => s.saving_id === this.savingId) : undefined;
    if (existing) {
      this.existing = existing;
      this.mode = existing.type;
      this.entry = { amount: existing.amount, date: existing.date || this.today, note: existing.note };
    } else {
      this.entry.date = this.today;
    }
  }

  get isEdit(): boolean { return !!this.existing; }

  get title(): string {
    if (!this.isEdit) return 'Add or withdraw money';
    return this.mode === 'deposit' ? 'Edit deposit' : 'Edit withdrawal';
  }

  get submitLabel(): string {
    if (this.isEdit) return 'Save changes';
    return this.mode === 'deposit' ? 'Add to savings' : 'Withdraw to income';
  }

  /** Net saved money WITHOUT the entry being edited (equals the total when adding). */
  get baseNet(): number {
    if (!this.existing) return this.savedTotal;
    const sign = this.existing.type === 'deposit' ? 1 : -1;
    return round2(this.savedTotal - sign * this.existing.amount);
  }

  /** What is still needed to reach the price, not counting the entry being edited. */
  get remainingExcl(): number {
    return Math.max(round2((this.item?.price ?? 0) - this.baseNet), 0);
  }

  setMode(m: SavingType): void {
    if (this.isEdit) return;
    this.mode = m;
    this.submitted = false;
  }

  /** Quick-fill buttons under the amount field (only when adding). */
  quickAmounts(): { label: string; value: number }[] {
    if (!this.item || this.isEdit) return [];
    const out: { label: string; value: number }[] = [];
    if (this.mode === 'deposit') {
      if (this.item.monthly_plan > 0) out.push({ label: 'Monthly plan', value: this.item.monthly_plan });
      if (this.remainingExcl > 0) out.push({ label: 'Remaining', value: this.remainingExcl });
    } else if (this.baseNet > 0) {
      out.push({ label: 'All saved', value: this.baseNet });
    }
    return out;
  }

  /* ---------- Validation ---------- */

  get amountError(): string | null {
    const a = Number(this.entry.amount);
    if (!this.entry.amount || isNaN(a) || a <= 0) return 'Enter an amount greater than zero.';
    if (a > 100000000) return 'Amount is too large.';

    const net = round2(this.baseNet + (this.mode === 'deposit' ? 1 : -1) * round2(a));
    if (net < 0) {
      return this.mode === 'withdraw'
        ? `You can withdraw at most ${this.currency}${fmtMoney(this.baseNet)}.`
        : `This deposit must be at least ${this.currency}${fmtMoney(-this.baseNet)} because money was withdrawn from it.`;
    }
    // Extra money this change takes from the income balance (negative = money returned)
    const extra = round2(net - this.savedTotal);
    if (extra > this.available) {
      return this.available > 0
        ? `Not enough income balance. Available: ${this.currency}${fmtMoney(this.available)}.`
        : 'You have no income balance available. Add income first.';
    }
    return null;
  }

  get dateError(): string | null {
    if (!this.entry.date || isNaN(new Date(this.entry.date).getTime())) return 'Pick a date.';
    if (this.entry.date > this.today) return 'Date cannot be in the future.';
    return null;
  }

  get noteError(): string | null {
    return this.entry.note && this.entry.note.length > 60 ? 'Note cannot exceed 60 characters.' : null;
  }

  /** Soft hint (not an error) when adding more than is still needed. */
  get overshootHint(): string | null {
    const a = Number(this.entry.amount);
    if (this.mode !== 'deposit' || !a || !this.item) return null;
    if (this.remainingExcl === 0) return 'This wish already reached its goal.';
    if (a > this.remainingExcl) return `That is ${this.currency}${fmtMoney(a - this.remainingExcl)} more than still needed.`;
    return null;
  }

  /* ---------- Actions ---------- */

  save(): void {
    this.submitted = true;
    if (!this.item || this.amountError || this.dateError || this.noteError) return;
    const amount = round2(Number(this.entry.amount));

    if (this.existing) {
      const ok = this.wishlistService.updateSaving(this.item.wishlist_id, this.existing.saving_id,
        { amount, date: this.entry.date, note: this.entry.note });
      if (!ok) { this.toastService.show('This change is not allowed.', 'error'); return; }
      this.toastService.show('Savings entry updated.', 'success');
    } else {
      this.wishlistService.addSaving(this.item.wishlist_id,
        { amount, type: this.mode, date: this.entry.date, note: this.entry.note });
      this.toastService.show(
        this.mode === 'deposit'
          ? `${this.currency}${fmtMoney(amount)} saved for ${this.item.name}.`
          : `${this.currency}${fmtMoney(amount)} returned to your income.`,
        'success'
      );
    }
    this.saved.emit();
  }

  /** Closes the pop-up (also used by the backdrop, the X button and the Escape key). */
  @HostListener('document:keydown.escape')
  cancel(): void {
    this.cancelled.emit();
  }
}
