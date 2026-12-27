import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WishlistSavingFormComponent } from './wishlist-saving-form.component';

describe('WishlistSavingFormComponent', () => {
  let component: WishlistSavingFormComponent;
  let fixture: ComponentFixture<WishlistSavingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WishlistSavingFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WishlistSavingFormComponent);
    component = fixture.componentInstance;
    component.wishId = 'does-not-exist';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show a friendly message when the wish does not exist', () => {
    expect(component.item).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('could not be found');
  });
});
