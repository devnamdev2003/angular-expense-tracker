import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SettingItemComponent } from '../../component/settings-components/setting-item/setting-item.component';
import { CategoryDropdownComponent } from '../../component/category-dropdown/category-dropdown.component';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ToastService } from '../../service/toast/toast.service';
import { FormModelComponent } from '../../component/form-model/form-model.component';
import { DownloadComponentComponent } from '../../component/settings-components/download-component/download-component.component';

import { UserService } from '../../service/localStorage/user.service';
import { ExpenseService } from '../../service/localStorage/expense.service';
import { Category, CategoryService } from '../../service/localStorage/category.service';
import { SalaryService } from '../../service/localStorage/salary.service';
import { UserData } from '../../component/settings-components/download-component/download-component.component';
import { GlobalLoaderService } from '../../service/global-loader/global-loader.service';
import { SectionService } from '../../service/section/section.service';
import { WishlistService } from '../../service/localStorage/wishlist.service';
import { SavingsService } from '../../service/localStorage/savings.service';

/**
 * @component
 * @description
 * Settings component for managing user preferences and categories.
 * 
 * Allows toggling dark mode, adding/deleting categories, and downloading data.
 */
@Component({
  selector: 'app-settings',
  imports: [
    FormsModule,
    CommonModule,
    SettingItemComponent,
    ReactiveFormsModule,
    CategoryDropdownComponent,
    FormModelComponent,
    DownloadComponentComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})

export class SettingsComponent {
  /** Flag to toggle dark mode */
  isDarkMode = false;

  /** Form for adding a new category */
  addCategoryForm!: FormGroup;

  /** Form for deleting a category */
  deleteCategoryForm!: FormGroup;

  /** Modal visibility states */
  showAddCategoryModal = false;

  /** Modal visibility states */
  showDeleteCategoryModal = false;

  /** Name of the currently selected category (display only) */
  selectedCategoryName: string = 'Select Category';

  /** Flag to show delete category option based on user categories */
  showDeleteCategoryOption: boolean = false;

  /** Flag to show user name modal */
  showUserNameModal: boolean = false;

  /** Form for adding a user name */
  addUserNameForm!: FormGroup;

  /** Form for edit a category */
  editCategoryForm!: FormGroup;

  /** Category of the currently selected category */
  selectedEditCategory: Category | null = null;

  /** Modal visibility states */
  showEditCategoryModal = false;

  /** Flag to show edit category option based on user categories */
  showEditCategoryOption: boolean = false;

  /** Modal visibility states */
  showSelectedEditCategoryModal: boolean = false;

  /**
    * Constructor to inject dependencies
    * @param userService User service for managing user preferences
    * @param expenseService Expense service for managing expenses
    * @param categoryService Category service for managing categories
    * @param salaryService Salary service for managing salarys
    * @param fb FormBuilder instance for creating reactive forms
    * @param toastService Toast service for showing notifications
    * @param globalLoaderService Service to control the global loading indicator
    * @constructor
    * @memberof SettingsComponent
   */
  constructor(
    public userService: UserService,
    private expenseService: ExpenseService,
    private categoryService: CategoryService,
    private salaryService: SalaryService,
    private savingsService: SavingsService,
    private wishlistService: WishlistService,
    private fb: FormBuilder,
    private toastService: ToastService,
    private globalLoaderService: GlobalLoaderService,
    private sectionService: SectionService
  ) { }

  /** 
   * Initializes component state and loads existing categories
   * 
   * Lifecycle hook that initializes the component.
   */
  ngOnInit(): void {
    const savedTheme = this.userService.getValue<string>('theme_mode') ?? 'light';
    this.isDarkMode = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark', this.isDarkMode);
    const existingCategories: Category[] = this.categoryService.getAll();

    this.addCategoryForm = this.fb.group({
      name: ['', [Validators.required, this.nameExistsValidator()]],
      icon: ['', [Validators.required, this.iconExistsValidator()]],
      color: ['#000000', [Validators.required, this.colorExistsValidator()]],
    });

    this.editCategoryForm = this.fb.group({
      name: ['', [Validators.required, this.nameExistsValidator()]],
      icon: ['', [Validators.required, this.iconExistsValidator()]],
      color: ['#000000', [Validators.required, this.colorExistsValidator()]],
    });

    const allExpenses = this.expenseService.getAll();
    const usedCategoryIds = allExpenses.map(exp => exp.category_id);
    // const defaultCategoryIds = existingCategories.filter(item => item.user_id == '0').map(cat => cat.category_id);
    this.deleteCategoryForm = this.fb.group({
      category_id: ['', [Validators.required, this.categoryInUseValidator(usedCategoryIds)]],
    });

    // Check if user has any custom categories
    let userId = this.userService.getValue<string>('id') || '0';
    if (existingCategories.some(cat => cat.user_id === userId)) {
      this.showEditCategoryOption = true;
      this.showDeleteCategoryOption = true;
    }

    this.addUserNameForm = this.fb.group({
      name: ['', [Validators.required]],
    });

    const user_name = this.userService.getValue<string>('user_name') ?? '';
    if (user_name.length === 0) {
      this.showUserNameModal = true;
    }
  }

  /**
   * Toggle between light and dark themes.
   */
  toggleTheme(): void {
    const savedTheme = this.userService.getValue<string>('theme_mode') ?? 'light';
    if (savedTheme === 'dark') {
      this.isDarkMode = false;
    }
    else {
      this.isDarkMode = true;
    }
    document.documentElement.classList.toggle('dark', this.isDarkMode);
    this.userService.update('theme_mode', this.isDarkMode ? 'dark' : 'light');
  }

  /**
   * Add a new category using the form data.
   */
  addCategory(): void {
    if (this.addCategoryForm.invalid) {
      this.addCategoryForm.markAllAsTouched();
      return;
    }
    const { name, icon, color } = this.addCategoryForm.value;
    this.categoryService.add({ name, icon, color, is_active: '1', expense_count: 0 });
    this.toastService.show('Category added successfully!', 'success');;
    this.closeCategoryModal();
    this.addCategoryForm.reset();
    this.showDeleteCategoryOption = true;
    this.showEditCategoryOption = true;
  }

  /**
   * Handles category selection from the dropdown.
   * @param category The selected category
   */
  onCategorySelected(category: any) {
    this.deleteCategoryForm.patchValue({ category_id: category.category_id });
    this.selectedCategoryName = category.name;
  }

  /**
   * Deletes the selected category after confirmation.
   */
  deleteCategory(): void {
    if (this.deleteCategoryForm.invalid) {
      this.deleteCategoryForm.markAllAsTouched();
      return;
    }
    if (confirm('Are you sure you want to delete this category?')) {
      const category_id = this.deleteCategoryForm.value;
      this.categoryService.delete(category_id.category_id);
      this.toastService.show(`Category deleted succesfully.`, 'success');
      this.closeDeleteCategoryModal();
      const existingCategories: Category[] = this.categoryService.getAll();
      let userId = this.userService.getValue<string>('id') || '0';
      if (existingCategories.some(cat => cat.user_id === userId)) {
        this.showEditCategoryOption = true;
        this.showDeleteCategoryOption = true;
      }
      else {
        this.showEditCategoryOption = false;
        this.showDeleteCategoryOption = false;
      }
    }
  }

  /**
   * Opens the modal to add a new category.
   */
  openCategoryModal(): void {
    this.addCategoryForm.reset();
    this.showAddCategoryModal = true;
  }

  /**
   * Opens the modal to delete a category.
   */
  openDeleteCategoryModal(): void {
    this.deleteCategoryForm.reset();
    this.showDeleteCategoryModal = true;
  }

  /** Closes the add category modal */
  closeCategoryModal(): void {
    this.showAddCategoryModal = false;
  }

  /** Closes the delete category modal */
  closeDeleteCategoryModal(): void {
    this.selectedCategoryName = "Select Category";
    this.showDeleteCategoryModal = false;
    this.deleteCategoryForm.reset();
  }

  /** Validates if the category name already exists */
  nameExistsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const existingCategories: Category[] = this.categoryService.getAll();
      const existingNames = existingCategories.map(cat => cat.name);
      const value = control.value?.trim().toLowerCase();
      if (!value) return null;
      if (this.selectedEditCategory) {
        const exists = existingNames.some(name => name.trim().toLowerCase() === value && name.trim().toLowerCase() != this.selectedEditCategory?.name.trim().toLowerCase());
        return exists ? { nameExists: true } : null;
      }
      const exists = existingNames.some(name => name.trim().toLowerCase() === value);
      return exists ? { nameExists: true } : null;
    };
  }

  /** Validates if the category icon already exists */
  iconExistsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const existingCategories: Category[] = this.categoryService.getAll();
      const existingIcons = existingCategories.map(cat => cat.icon);
      const value = control.value;
      if (!value) return null;
      if (this.selectedEditCategory) {
        const exists = existingIcons.some(icon => icon.trim() === value && icon.trim() != this.selectedEditCategory?.icon.trim());
        return exists ? { iconExists: true } : null;
      }
      const exists = existingIcons.includes(value);
      return exists ? { iconExists: true } : null;
    };
  }

  /** Validates if the category color already exists */
  colorExistsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const existingCategories: Category[] = this.categoryService.getAll();
      const existingColors = existingCategories.map(cat => cat.color);
      const value = control.value;
      if (!value) return null;
      if (this.selectedEditCategory) {
        const exists = existingColors.some(color => color === value && color != this.selectedEditCategory?.color);
        return exists ? { colorExists: true } : null;
      }
      const exists = existingColors.includes(value);
      return exists ? { colorExists: true } : null;
    };
  }

  /** Validates if the category is in use by any expense */
  categoryInUseValidator(expenseCategories: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;
      const inUse = expenseCategories.some(cat => cat === value);
      return inUse ? { categoryInUse: true } : null;
    };
  }

  /** Validates if the category is a default category */
  defaultCategoryValidator(expenseCategories: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;
      const inUse = expenseCategories.some(cat => cat === value);
      return inUse ? { defaultCategory: true } : null;
    };
  }

  /** Reference to the file input element for importing expenses */
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  /** Opens the file input dialog to select a JSON file for import */
  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  /** Handles the file upload and processes the JSON data */
  handleFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    // ✅ Check if file is selected
    if (!file) {
      this.toastService.show('No file selected.', 'warning');
      return;
    }

    // ✅ Validate file type (accept only .json)
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      this.toastService.show('Only JSON files are allowed.', 'error');
      input.value = '';
      return;
    }

    // ✅ (Optional) Validate file size (e.g., max 1MB)
    const maxSizeInBytes = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSizeInBytes) {
      this.toastService.show('File size exceeds 1MB limit.', 'error');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    this.globalLoaderService.show('Uploading Data...');
    let isFileUploaded: boolean = false;
    reader.onload = () => {
      try {
        const content = reader.result as string;

        // Validate JSON parse
        const json: UserData = JSON.parse(content);
        if (!Array.isArray(json.expenseData)) throw new Error('Invalid or missing expense data.');
        if (typeof json.userData !== 'object' || json.userData === null) throw new Error('Invalid or missing user data.');
        if (!Array.isArray(json.categoryData)) throw new Error('Invalid or missing category data.');
        if (!Array.isArray(json.salaryData)) throw new Error('Invalid or missing salary data.');
        if (!Array.isArray(json.savingData)) throw new Error('Invalid or missing saving data.');
        // wishlistData is optional so exports made before the Wishlist feature can still be imported
        if (json.wishlistData !== undefined && !Array.isArray(json.wishlistData)) throw new Error('Invalid wishlist data.');
        

        // Validate each item
        const validData = json.expenseData.filter(item =>
          typeof item.amount === 'number' &&
          typeof item.date === 'string' &&
          typeof item.time === 'string' &&
          typeof item.category_id === 'string' &&
          typeof item.payment_mode === 'string' &&
          (typeof item.note === 'string' || item.note === null) &&
          (typeof item.location === 'string' || item.location === null) &&
          typeof item.isExtraSpending === 'boolean'
        );

        if (validData.length === 0) {
          this.toastService.show('No valid expenses found in the file.', 'warning');
          return;
        }
        // ✅ Confirm with user
        const confirmed = confirm(`Found ${validData.length} valid expenses. Do you want to import them?`);
        if (!confirmed) {
          this.toastService.show('Import cancelled.', 'info');
          return;
        }

        this.userService.updateUserData(json.userData);
        const validCategories = json.categoryData.filter(cat => cat.user_id !== "0");
        this.categoryService.addBulk(validCategories);
        this.salaryService.updateAllSalaries(json.salaryData);
        this.savingsService.updateAllSavings(json.savingData);
        this.wishlistService.updateAllWishlist(json.wishlistData ?? []);
        this.expenseService.addBulk(validData);
        isFileUploaded = true;

      } catch (e) {
        console.error('Error parsing file:', e);
        isFileUploaded = false;
        const errorMessage = typeof e === 'object' && e !== null && 'message' in e ? (e as { message?: string }).message : undefined;
        this.toastService.show(errorMessage || 'Failed to parse JSON.', 'error');
      } finally {
        this.globalLoaderService.hide();
        if (isFileUploaded) {
          this.toastService.show(
            'Data imported successfully. Please restart the app to see the updated data.',
            'success',
            5000
          );
        }
        input.value = '';
      }

    };

    reader.onerror = () => {
      console.error('File reading error:', reader.error);
      this.toastService.show('Failed to read the file.', 'error');
      this.globalLoaderService.hide();
      input.value = '';
    };

    reader.readAsText(file);
  }

  /**
   * Updates the application by clearing caches and reloading the page.
   * This is useful for applying updates or changes to the app.
   */
  updateApp() {
    if ('caches' in window) {
      caches.keys().then((names: string[]) => {
        names.forEach(name => caches.delete(name));
      }).finally(() => {
        this.userService.update('is_app_updated', true);
        (window as Window).location.reload();
      });
    } else {
      this.userService.update('is_app_updated', true);
      (window as Window).location.reload();
    }
  }

  /** Closes the UserName modal */
  closeUserNameModal(): void {
    this.showUserNameModal = false;
  }

  /**
   * Add a UserName using the form data.
   */
  addUserName(): void {
    if (this.addUserNameForm.invalid) {
      this.addUserNameForm.markAllAsTouched();
      return;
    }
    const name: string = (this.addUserNameForm.value.name || '').trim();
    if (name.length === 0) {
      this.addUserNameForm.value.name = '';
      this.addUserNameForm.invalid;
      return;
    }
    this.userService.update('user_name', name);
    this.toastService.show('User name successfully!', 'success');;
    this.closeCategoryModal();
    this.addUserNameForm.reset();
    this.showUserNameModal = false;
  }

  /**
   * Opens the modal to add a UserName.
   */
  openUserNameModal(): void {
    this.addUserNameForm.reset();
    this.showUserNameModal = true;
  }

  /**
   * Opens the modal to edit a category.
   */
  openEditCategoryModal(): void {
    this.editCategoryForm.reset();
    this.editCategoryForm = this.fb.group({
      name: [this.selectedEditCategory?.name, [Validators.required, this.nameExistsValidator()]],
      icon: [this.selectedEditCategory?.icon, [Validators.required, this.iconExistsValidator()]],
      color: [this.selectedEditCategory?.color, [Validators.required, this.colorExistsValidator()]],
    });
    this.showEditCategoryModal = true;
    this.closeSelectedEditCategoryModal();
  }

  /**
   * edit a category using the form data.
   */
  editCategory(): void {
    if (this.editCategoryForm.invalid) {
      this.editCategoryForm.markAllAsTouched();
      return;
    }
    const { name, icon, color } = this.editCategoryForm.value;
    if (this.selectedEditCategory?.category_id) {
      this.categoryService.update(this.selectedEditCategory.category_id, { name, icon, color });
    }
    this.toastService.show('Category Edit successfully!', 'success');;
    this.closeEditCategoryModal();
    this.editCategoryForm.reset();
  }

  /** Closes the edit category modal */
  closeEditCategoryModal(): void {
    this.showEditCategoryModal = false;
    this.selectedEditCategory = null;
  }

  /**
   * Opens the modal to select a category to edit.
   */
  openSelectedEditCategoryModal(): void {
    this.showSelectedEditCategoryModal = true;
  }

  /**
   * Handles category selection from the dropdown.
   * @param category The selected category
   */
  onCategorySelectedEdit(category: any) {
    this.selectedEditCategory = category;
    this.openEditCategoryModal();
  }

  /** Closes the select category modal for edit */
  closeSelectedEditCategoryModal(): void {
    this.selectedCategoryName = "Select Category";
    this.showSelectedEditCategoryModal = false;
    if (!this.showEditCategoryModal) {
      this.selectedEditCategory = null;
    }
  }

  openBackupView(): void {
    this.sectionService.setSection("cloudBackup");
  }

  openHelpCenter(section: string, event: Event): void {
    event.preventDefault();
    this.sectionService.setSection(section);
  }
}