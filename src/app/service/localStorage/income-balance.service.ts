import { Injectable } from '@angular/core';
import { SalaryService } from './salary.service';
import { ExpenseService } from './expense.service';
import { SavingsService } from './savings.service';
import { WishlistService } from './wishlist.service';

/**
 * Calculates the money the user still has available from their income.
 *
 * available = all income − all expenses − savings taken from income − money saved for wishes
 *
 * This is the same formula the Income tab uses for "Current Balance"
 * (without the date filter), so the two always agree.
 */
@Injectable({ providedIn: 'root' })
export class IncomeBalanceService {
    constructor(
        private salaryService: SalaryService,
        private expenseService: ExpenseService,
        private savingsService: SavingsService,
        private wishlistService: WishlistService
    ) { }

    getAvailableBalance(): number {
        const income = this.salaryService.getAll()
            .filter(t => t.viewMode === 'salary')
            .reduce((acc, t) => acc + Number(t.amount || 0), 0);
        const spent = this.expenseService.getAll()
            .reduce((acc, e) => acc + Number(e.amount || 0), 0);
        const savingsFromIncome = Math.max(this.savingsService.getTotalSavingsFromIncome(), 0);
        const wishlistSaved = this.wishlistService.getTotalSaved();
        return Math.round((income - spent - savingsFromIncome - wishlistSaved) * 100) / 100;
    }
}
