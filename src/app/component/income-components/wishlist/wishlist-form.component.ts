import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WishlistService, Wishlist, WishlistPriority } from '../../../service/localStorage/wishlist.service';
import { UserService } from '../../../service/localStorage/user.service';
import { ConfigService } from '../../../service/config/config.service';
import { monthsLeft, netSaved, suggestedMonthly } from '../../../service/localStorage/wishlist-plan.util';
import { PRIORITIES } from './wishlist-ui';

/**
 * Full-page form used to create a new wish or edit an existing one.
 * (Savings for the wish are managed on the details page.)
 */
@Component({
  selector: 'app-wishlist-form',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './wishlist-form.component.html'
})
export class WishlistFormComponent implements OnInit {

  /** Id of the wish to edit. Leave empty to create a new wish. */
  @Input() wishId: string | null = null;

  /** Fired after a successful save. `isNew` tells the parent whether a wish was created. */
  @Output() saved = new EventEmitter<{ id: string; isNew: boolean }>();

  /** Fired when the user cancels. */
  @Output() cancelled = new EventEmitter<void>();

  readonly priorities = PRIORITIES;
  readonly noteMaxLength = 500;

  currency = '';
  today = '';
  isEdit = false;
  submitted = false;

  /** Money already saved for this wish (edit mode only) */
  savedSoFar = 0;
  private original?: Wishlist;

  form: {
    name: string;
    price: number | null;
    priority: WishlistPriority;
    target_date: string;
    monthly_plan: number | null;
    note: string;
  } = { name: '', price: null, priority: 'medium', target_date: '', monthly_plan: null, note: '' };

  constructor(
    private wishlistService: WishlistService,
    private userService: UserService,
    private configService: ConfigService
  ) {
    this.currency = this.userService.getValue<string>('currency') || '';
  }

  ngOnInit(): void {
    this.today = this.configService.getLocalTime().split('T')[0];
    const item = this.wishId ? this.wishlistService.getById(this.wishId) : undefined;
    if (item) {
      this.isEdit = true;
      this.original = item;
      this.savedSoFar = netSaved(item.savings);
      this.form = {
        name: item.name,
        price: item.price,
        priority: item.priority,
        target_date: item.target_date || '',
        monthly_plan: item.monthly_plan > 0 ? item.monthly_plan : null,
        note: item.note || ''
      };
    }
  }

  /* ---------- Suggestion ---------- */

  /** Months available until the chosen target date (0 = no / past date). */
  get monthsAvailable(): number {
    return monthsLeft(this.form.target_date, this.today);
  }

  /** Monthly amount needed to reach the price by the target date. */
  get suggestion(): number {
    return suggestedMonthly(Number(this.form.price) || 0, this.savedSoFar, this.form.target_date, this.today);
  }

  useSuggestion(): void {
    if (this.suggestion > 0) this.form.monthly_plan = this.suggestion;
  }

  /* ---------- Validation ---------- */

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
    // Only block past dates when the date is new/changed, so old wishes stay editable
    if (t < this.today && t !== (this.original?.target_date || '')) return 'Target date cannot be in the past.';
    return null;
  }

  get planError(): string | null {
    const v = this.form.monthly_plan;
    if (v === null || v === undefined || (v as unknown) === '') return null; // optional
    const n = Number(v);
    if (isNaN(n) || n < 0) return 'Monthly plan cannot be negative.';
    if (n > 100000000) return 'Monthly plan is too large.';
    return null;
  }

  get noteError(): string | null {
    if (this.form.note && this.form.note.length > this.noteMaxLength) {
      return `Description cannot exceed ${this.noteMaxLength} characters.`;
    }
    return null;
  }

  get isValid(): boolean {
    return !this.nameError && !this.priceError && !this.targetDateError && !this.planError && !this.noteError;
  }

  /* ---------- Actions ---------- */

  save(): void {
    this.submitted = true;
    if (!this.isValid) return;

    const data = {
      name: this.form.name.trim(),
      price: Number(this.form.price),
      priority: this.form.priority,
      target_date: this.form.target_date || '',
      monthly_plan: Number(this.form.monthly_plan) || 0,
      note: (this.form.note || '').trim()
    };

    if (this.isEdit && this.wishId) {
      this.wishlistService.update(this.wishId, data);
      this.saved.emit({ id: this.wishId, isNew: false });
    } else {
      const id = this.wishlistService.add({
        ...data,
        date_added: this.today,
        is_purchased: false,
        purchased_date: ''
      });
      this.saved.emit({ id, isNew: true });
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
