'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">expense-wise documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search"><input type="text" placeholder="Type to search"></div>` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Overview
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        README
                                </a>
                            </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter modules">
                        <a data-type="chapter-link" href="modules.html">
                            <div class="menu-toggler linked" data-bs-toggle="collapse" ${ isNormalMode ?
                                'data-bs-target="#modules-links"' : 'data-bs-target="#xs-modules-links"' }>
                                <span class="icon ion-ios-archive"></span>
                                <span class="link-name">Modules</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                        </a>
                        <ul class="links collapse " ${ isNormalMode ? 'id="modules-links"' : 'id="xs-modules-links"' }>
                            <li class="link">
                                <a href="modules/TemplatePlaygroundModule.html" data-type="entity-link" >TemplatePlaygroundModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#components-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' : 'data-bs-target="#xs-components-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' }>
                                            <span class="icon ion-md-cog"></span>
                                            <span>Components</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="components-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' :
                                            'id="xs-components-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' }>
                                            <li class="link">
                                                <a href="components/TemplatePlaygroundComponent.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TemplatePlaygroundComponent</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' : 'data-bs-target="#xs-injectables-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' :
                                        'id="xs-injectables-links-module-TemplatePlaygroundModule-a48e698b66bad8be9ff3b78b5db8e15ee6bb54bd2575fdb1bb61a34e76437cc54b2e161854c3d6c97b4c751d05ff3a43b70b87ceffd46d3c5bf53f6f161e3044"' }>
                                        <li class="link">
                                            <a href="injectables/HbsRenderService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >HbsRenderService</a>
                                        </li>
                                        <li class="link">
                                            <a href="injectables/TemplateEditorService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TemplateEditorService</a>
                                        </li>
                                        <li class="link">
                                            <a href="injectables/ZipExportService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ZipExportService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AddExpenseComponent.html" data-type="entity-link" >AddExpenseComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AiComponent.html" data-type="entity-link" >AiComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AmountEyeComponent.html" data-type="entity-link" >AmountEyeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AppComponent.html" data-type="entity-link" >AppComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/BankAccountsComponent.html" data-type="entity-link" >BankAccountsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CalendarComponent.html" data-type="entity-link" >CalendarComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CategoryDropdownComponent.html" data-type="entity-link" >CategoryDropdownComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CloudBackupComponent.html" data-type="entity-link" >CloudBackupComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DownloadComponentComponent.html" data-type="entity-link" >DownloadComponentComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ExpenseDetailsModalComponent.html" data-type="entity-link" >ExpenseDetailsModalComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ExpenseListComponent.html" data-type="entity-link" >ExpenseListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ExpenseWiseComponent.html" data-type="entity-link" >ExpenseWiseComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/FooterComponent.html" data-type="entity-link" >FooterComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/FormModelComponent.html" data-type="entity-link" >FormModelComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/GlobalLoaderComponent.html" data-type="entity-link" >GlobalLoaderComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/GraphsComponent.html" data-type="entity-link" >GraphsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/HamburgerMenuComponent.html" data-type="entity-link" >HamburgerMenuComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/HelpDashboard.html" data-type="entity-link" >HelpDashboard</a>
                            </li>
                            <li class="link">
                                <a href="components/HomeComponent.html" data-type="entity-link" >HomeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/InstallAppPopupComponentComponent.html" data-type="entity-link" >InstallAppPopupComponentComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ListExpensesComponent.html" data-type="entity-link" >ListExpensesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MusicComponent.html" data-type="entity-link" >MusicComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/NavbarComponent.html" data-type="entity-link" >NavbarComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PieChartComponent.html" data-type="entity-link" >PieChartComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PlaylistMusicComponent.html" data-type="entity-link" >PlaylistMusicComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SalaryComponent.html" data-type="entity-link" >SalaryComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SavingComponent.html" data-type="entity-link" >SavingComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SearchButtonComponent.html" data-type="entity-link" >SearchButtonComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SearchMusicComponent.html" data-type="entity-link" >SearchMusicComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SettingItemComponent.html" data-type="entity-link" >SettingItemComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SettingsComponent.html" data-type="entity-link" >SettingsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SidebarComponent.html" data-type="entity-link" >SidebarComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SplashScreenComponent.html" data-type="entity-link" >SplashScreenComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TestComponent.html" data-type="entity-link" >TestComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ToastComponent.html" data-type="entity-link" >ToastComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WishlistComponent.html" data-type="entity-link" >WishlistComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WishlistDetailComponent.html" data-type="entity-link" >WishlistDetailComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WishlistFormComponent.html" data-type="entity-link" >WishlistFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WishlistSavingFormComponent.html" data-type="entity-link" >WishlistSavingFormComponent</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/BackNavigationService.html" data-type="entity-link" >BackNavigationService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/BackupKeyService.html" data-type="entity-link" >BackupKeyService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CategoryService.html" data-type="entity-link" >CategoryService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ConfigService.html" data-type="entity-link" >ConfigService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ExpenseService.html" data-type="entity-link" >ExpenseService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GeminiApiService.html" data-type="entity-link" >GeminiApiService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GlobalLoaderService.html" data-type="entity-link" >GlobalLoaderService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GoalService.html" data-type="entity-link" >GoalService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/HbsRenderService.html" data-type="entity-link" >HbsRenderService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/IncomeBalanceService.html" data-type="entity-link" >IncomeBalanceService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/NativeAppServiceService.html" data-type="entity-link" >NativeAppServiceService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PostApiService.html" data-type="entity-link" >PostApiService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RestoreDataService.html" data-type="entity-link" >RestoreDataService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SaavnService.html" data-type="entity-link" >SaavnService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SalaryService.html" data-type="entity-link" >SalaryService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SavingsService.html" data-type="entity-link" >SavingsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ScreenTypeService.html" data-type="entity-link" >ScreenTypeService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SectionService.html" data-type="entity-link" >SectionService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/StorageService.html" data-type="entity-link" >StorageService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SyncSchemaService.html" data-type="entity-link" >SyncSchemaService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TemplateEditorService.html" data-type="entity-link" >TemplateEditorService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ToastService.html" data-type="entity-link" >ToastService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserLikedSongsService.html" data-type="entity-link" >UserLikedSongsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserService.html" data-type="entity-link" >UserService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UtilService.html" data-type="entity-link" >UtilService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WishlistService.html" data-type="entity-link" >WishlistService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ZipExportService.html" data-type="entity-link" >ZipExportService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/BankAccount.html" data-type="entity-link" >BankAccount</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Category.html" data-type="entity-link" >Category</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ChatMessage.html" data-type="entity-link" >ChatMessage</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompoDocConfig.html" data-type="entity-link" >CompoDocConfig</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Expense.html" data-type="entity-link" >Expense</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/FAQ.html" data-type="entity-link" >FAQ</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Goal.html" data-type="entity-link" >Goal</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/HeatmapSummary.html" data-type="entity-link" >HeatmapSummary</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MonthGroup.html" data-type="entity-link" >MonthGroup</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PriorityMeta.html" data-type="entity-link" >PriorityMeta</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Salary.html" data-type="entity-link" >Salary</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Saving.html" data-type="entity-link" >Saving</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Schema.html" data-type="entity-link" >Schema</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Session.html" data-type="entity-link" >Session</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Song.html" data-type="entity-link" >Song</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SongArtists.html" data-type="entity-link" >SongArtists</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SongDownloadUrl.html" data-type="entity-link" >SongDownloadUrl</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SongImage.html" data-type="entity-link" >SongImage</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/StatusChip.html" data-type="entity-link" >StatusChip</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Template.html" data-type="entity-link" >Template</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/User.html" data-type="entity-link" >User</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserData.html" data-type="entity-link" >UserData</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Wishlist.html" data-type="entity-link" >Wishlist</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WishlistHistoryState.html" data-type="entity-link" >WishlistHistoryState</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WishlistSaving.html" data-type="entity-link" >WishlistSaving</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Functions</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Type aliases</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Routes</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Documentation coverage</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentation generated using <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});