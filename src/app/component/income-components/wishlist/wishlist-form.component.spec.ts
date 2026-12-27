import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WishlistFormComponent } from './wishlist-form.component';

describe('WishlistFormComponent', () => {
  let component: WishlistFormComponent;
  let fixture: ComponentFixture<WishlistFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WishlistFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WishlistFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not be valid until a name and price are entered', () => {
    expect(component.isValid).toBeFalse();
    component.form.name = 'Bike';
    component.form.price = 5000;
    expect(component.isValid).toBeTrue();
  });
});
