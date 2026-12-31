import { Component } from '@angular/core';
import { UserService } from '../../service/localStorage/user.service';

@Component({
  selector: 'app-amount-eye',
  standalone: true,
  template: `<button type="button" (click)="user.toggleAmounts()" class="flex items-center justify-center rounded-full w-9 h-9 bg-white/20"
    [attr.aria-label]="user.hideAmounts ? 'Show amounts' : 'Hide amounts'">
    <i class="fa-solid" [class]="user.hideAmounts ? 'fa-eye-slash' : 'fa-eye'"></i>
  </button>`,
})
export class AmountEyeComponent {
  constructor(public user: UserService) {}
}
