import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WishlistDetailComponent } from './wishlist-detail.component';

describe('WishlistDetailComponent', () => {
  let component: WishlistDetailComponent;
  let fixture: ComponentFixture<WishlistDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WishlistDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WishlistDetailComponent);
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
