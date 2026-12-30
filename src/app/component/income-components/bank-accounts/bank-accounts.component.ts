import { Component, EventEmitter, HostListener, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BankAccount, UserService } from '../../../service/localStorage/user.service';
import { SavingsService } from '../../../service/localStorage/savings.service';
import { BackNavigationService } from '../../../service/navigation/back-navigation.service';
import { ToastService } from '../../../service/toast/toast.service';

/** closed = only the summary row; the rest are screens layered on the history stack. */
type BankView = 'closed' | 'page' | 'form' | 'delete';

const FULL_NAMES: Record<string, string> = {
  sbi: 'State Bank of India', hdfc: 'HDFC Bank Ltd.', 'hdfc bank': 'HDFC Bank Ltd.',
  uco: 'UCO Bank', canara: 'Canara Bank', 'union bank': 'Union Bank of India', icici: 'ICICI Bank Ltd.', axis: 'Axis Bank Ltd.', pnb: 'Punjab National Bank', bob: 'Bank of Baroda',
};

@Component({
  selector: 'app-bank-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bank-accounts.component.html',
  styleUrl: './bank-accounts.component.css',
})
export class BankAccountsComponent implements OnInit, OnDestroy {
  @Output() subViewChange = new EventEmitter<boolean>();
  view: BankView = 'closed';
  /** Lets the top-bar back arrow go back one screen. */
  private readonly backHandler = () => this.back();
  accounts: BankAccount[] = [];
  currency = '';
  savings = 0;
  selected: BankAccount | null = null;
  bankName = '';
  balance: number | null = null;
  error = '';
  /** Banks whose logo file was not found. */
  noLogo = new Set<string>();
  private depth = 0;
  private leaving = false;

  constructor(
    private userService: UserService,
    private savingsService: SavingsService,
    private toastService: ToastService,
    private backNavigation: BackNavigationService
  ) {}

  ngOnInit(): void {
    this.accounts = this.userService.getValue<BankAccount[]>('bank_accounts') || [];
    this.currency = this.userService.getValue<string>('currency') || '';
    this.savings = this.savingsService.getAll().reduce((sum, s) => sum + Number(s.amount), 0);
    // Drop a stale entry left over from a refresh
    if (window.history.state?.bank) window.history.replaceState(null, '');
  }

  ngOnDestroy(): void {
    this.backNavigation.unregister(this.backHandler);
    if (this.depth > 0) window.history.go(-this.depth);
  }

  get total(): number {
    return this.accounts.reduce((sum, a) => sum + Number(a.balance), 0);
  }

  /** Bank balance as a share of bank balance + recorded savings. */
  get share(): number | null {
    return this.total > 0 && this.savings > 0 ? (this.total / (this.total + this.savings)) * 100 : null;
  }

  /** Optional logo file, e.g. assets/img/banks/sbi.png */
  logo(name: string): string {
    return `assets/img/banks/${name.trim().toLowerCase().replace(/\s+/g, '-')}.png`;
  }

  money(value: number): string {
    const locale = this.currency === '₹' ? 'en-IN' : 'en-US';
    return this.currency + value.toLocaleString(locale, { maximumFractionDigits: 2 });
  }

  fullName(name: string): string {
    return FULL_NAMES[name.toLowerCase()] ?? 'Bank account';
  }

  /* ---------- Navigation: every screen is one history entry ---------- */

  go(view: BankView, account: BankAccount | null = null): void {
    if (this.leaving) return;
    this.prepare(view, account);
    this.depth++;
    window.history.pushState({ bank: view, id: account?.id, depth: this.depth }, '');
  }

  back(): void {
    if (this.leaving || this.depth === 0) return;
    this.leaving = true; // ignores double taps until popstate arrives
    window.history.back();
  }

  /** Phone / browser back button, and our own back(). */
  @HostListener('window:popstate', ['$event'])
  onPopState(event: PopStateEvent): void {
    this.leaving = false;
    const state = event.state;
    const account = this.accounts.find(a => a.id === state?.id) ?? null;
    // A forward step to a deleted account falls back to the list
    const view: BankView = !state?.bank ? 'closed' : state.id && !account ? 'page' : state.bank;
    this.depth = state?.bank ? state.depth : 0;
    this.prepare(view, account);
  }

  private prepare(view: BankView, account: BankAccount | null): void {
    this.view = view;
    if (view === 'closed') this.backNavigation.unregister(this.backHandler);
    else this.backNavigation.register(this.backHandler);
    this.subViewChange.emit(view !== 'closed');
    this.selected = account;
    this.error = '';
    if (view === 'form') {
      this.bankName = account?.bank_name ?? '';
      this.balance = account?.balance ?? null;
    }
  }

  /* ---------- Data ---------- */

  save(): void {
    if (this.leaving) return;
    const name = this.bankName.trim();
    const id = this.selected?.id;
    if (!name) { this.error = 'Enter the bank name.'; return; }
    if (this.balance === null || !Number.isFinite(this.balance)) { this.error = 'Enter the balance.'; return; }
    if (this.accounts.some(a => a.id !== id && a.bank_name.toLowerCase() === name.toLowerCase())) {
      this.error = 'This bank is already added.';
      return;
    }
    const entry: BankAccount = { id: id ?? Date.now().toString(), bank_name: name, balance: this.balance };
    this.persist(
      id ? this.accounts.map(a => (a.id === id ? entry : a)) : [...this.accounts, entry],
      id ? 'Account updated' : 'Account added'
    );
  }

  remove(): void {
    if (this.leaving) return;
    this.persist(this.accounts.filter(a => a.id !== this.selected?.id), 'Account deleted');
  }

  private persist(accounts: BankAccount[], message: string): void {
    this.accounts = accounts;
    this.userService.update('bank_accounts', accounts);
    this.toastService.show(message, 'success');
    this.back();
  }
}
