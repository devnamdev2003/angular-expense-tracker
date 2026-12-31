# [📘 Expense Tracker](https://exwise.vercel.app/)

> ### Expense Wisely – Where Your Money Stops Playing Hide and Seek!

## 📌 Overview

**Expense Tracker** is a mobile-first financial management application designed to help users easily track their daily and monthly expenses. The application emphasizes a user-friendly UI/UX tailored specifically for smartphones, allowing seamless personal finance management on the go.

This application leverages **Angular** as the frontend framework and **Tailwind CSS** for responsive and modern UI styling. All user data is stored in **LocalStorage**, making the app lightweight and independent of backend dependencies.

---

<a href="https://github.com/devnamdev2003/angular-expense-tracker/raw/refs/heads/main/exwise.apk">⬇️ Download APK</a> | <a href="https://exwise.vercel.app/">🌐 Live Demo</a> | <a href="https://github.com/devnamdev2003/angular-expense-tracker">🔗 GitHub</a> | <a href="https://exwisedoc.vercel.app/">📄 Code Documentation</a>

---

## 🧰 Tech Stack

| Technology           | Purpose                         |
| -------------------- | ------------------------------- |
| Angular              | Frontend application logic      |
| Tailwind CSS         | Styling and responsive UI       |
| LocalStorage         | Persistent data storage         |
| Spring Boot          | Backend api logic               |

---

## 📱 Features & Functionality

### 1. **Dashboard View**

* Upon launch, users are greeted with two interactive graphs:
  * **Expense Graph**:
    - Displays a line graph representing user expenses over time.
    - Supports multiple **time-based views**:
      - **Daily** – View expenses for individual days.
      - **Monthly** – View month-wise expense distribution.
      - **Yearly** – View yearly expense trends.
    - Includes a **graph representation toggle**:
      - **Discrete (discrete values)** – Shows period-wise expense values.
      - **Cumulative** – Shows a running total of expenses over time, useful for understanding overall spending growth.
    - Graph updates dynamically based on the selected time range and graph mode.
  * **Category-wise Pie Chart**: Visualizes how the expenses are distributed across different categories (e.g., Food, Travel, Shopping).

---

### 2. **Add Expense View**

Allows users to add new expense entries through a form. Input fields include:

* 💰 **Amount**
* 📅 **Date & Time**
* 🏷️ **Category** (chosen from a dropdown list)
* 💳 **Payment Source** (optional, see *Payment Sources* below). If the amount is more than the source's balance, an error appears under the amount field and the expense is not saved.
* 📍 **Location** (chosen from a dropdown list or manually typed)
* 📝 **Note** (chosen from a dropdown list or manually typed)
* 💡 **Extra Spending**

All expenses are stored in the device's **LocalStorage** and reflected immediately in graphs and listings.

---

### 3. **Calendar View**

* Users can view a **monthly calendar** to explore expenses on specific dates.
* Tap any date to open a **popup modal** displaying all expenses for that day.
* Navigate across **months and years** to view past or future expenses.
* Toggle the Show HeatMap switch to highlight each day based on spending intensity.
  * Days are color-coded based on spending thresholds (e.g. No expense, < threshold, between thresholds, > threshold) for quick insights.
  * Users can now **customize the threshold amounts** for each heatmap color:
    * **Red (Rose)** – default  > ₹1000
    * **Yellow (Amber)** – default ₹500 - 1000
    * **Green (Emerald)** – default < ₹500
  * A **summary table** displays each color, the number of days, the total expense, and an **Edit button** for updating the thresholds.
    * Editing allows users to set a new amount for the corresponding color, immediately updating the heatmap visualization.
  * Additionally, users can enable a radio option to automatically set threshold values based on their budget, where
    * Rose represents the average spent per day amount.
    * Emerald represents the suggested spending per day amount.

---

### 4. **List View**

* Displays all user expenses in a scrollable, and sortable list.
* Users can:

  * 🔍 **Search** expenses quickly by typing keywords (note or location).
  * 🧾 **Sort** expenses by date, amount, or category.
  * 🎯 **Filter** by category, date, extra spending, and payment source.
  * 🖱️ Tap any entry to open a **modal** with complete details and options to **edit** or **delete** the expense. Editing checks the source balance too, and deleting returns the money to the source.
  * Expenses saved before payment sources existed still show their old payment mode. Choosing a source for one deducts its amount from that source's current balance.

---

### 5. **Financial Dashboard (Income, Budget, Savings & Wishlist)**

The **Financial Dashboard** is a single screen with **four tabs** — **Income | Budget | Savings | Wishlist** — centered at the top. It transitions between total income tracking, granular monthly budgeting, savings goals and a purchase wishlist, along with advanced filtering capabilities for deeper financial insights.

* **Income** – record income from all sources, see your balance and manage your **Payment Sources**.
* **Budget** – set a monthly limit and track daily spending against it.
* **Savings** – set a savings goal and record the money you put aside.
* **Wishlist** – plan the things you want to buy, with priorities and target dates *(see below)*.

#### 🏦 Payment Sources *(Income tab)*

* Add your bank accounts, cards, UPI Lite or cash, each with a **name**, **type** and **current balance**. One source can be set as the **default** for new expenses.
* See the **total active balance**, and sort sources by *Recent*, *Name* or *Amount*.
* **Automatic balance:** adding an expense deducts it from the chosen source; editing or deleting the expense adjusts it back. Choosing **None** changes no balance.
* **No overspending:** an expense larger than the source's balance is blocked. This applies to every source type, including cards.
* **Transfer Money** between sources. You cannot transfer more than the source holds.
* A source used by expenses is **archived** instead of deleted, and can be restored.
* Source balances are kept separately from the Income balance: recording income does not add money to a source.

#### 👁️ Hide Amounts

* Tap the **eye** button on the Income, Savings, Wishlist or Payment Sources screens to hide or show money amounts.

**Key capabilities include:**

* 💼 **Dynamic Financial Modes**
  * **Income Tracking:** Tracks total accumulated income from all sources (salary and extra income).
  * **Budget Tracking:** Focuses on a specific month's limits to prevent overspending.
  * The system intelligently calculates metrics based on the active `viewMode`.

* 🔎 **Income Date Range Filtering**
  * Users can filter income records between a selected **start month and end month**.
  * Displays income analytics based only on the selected period.
  * Allows better financial analysis such as:

    * Tracking income trends over time.
    * Reviewing earnings for specific periods.
    * Simplifying historical income comparisons.

* 💰 **Multiple Income Sources**
  * Besides your salary, you can record money from other places by choosing a **Source** (dropdown) when adding or editing an income entry:
    * 💼 **Salary**
    * 🎁 **Bonus / Gift**
    * 📈 **Interest**
    * 🔁 **Refund**
    * ➕ **Other** – a note is required to describe it (e.g. *"sold old phone"*).
  * Every income row shows a colored **source badge** and its note.
  * **Total Income, Balance and Income Usage** include all sources, so extra income is counted automatically.
  * Existing entries (made before this feature) are treated as **Salary**, so no data is lost.
  * The source is included in JSON export, import and cloud backup.

* 📊 **Income Breakdown & Source Filter**
  * An **Income Breakdown** card (shown once you have more than one source) displays a split bar and the amount per source, plus the total extra income.
  * **Source chips** above the list (*All, Salary, Freelance, …*) filter the income list by source. Totals are not affected by this filter.
  * Works together with the **Income Date Range Filter**.
  * The Income tab keeps a clean layout: the three daily stat cards (Allowed/Day, Spent/Day, Suggested/Day) are shown only in the **Budget** view.


* 📅 **Daily Spending Intelligence** *(Budget view)*
  * **Allowed/Day:** Your theoretical daily limit based on the total budget and days in the month.
  * **Spent/Day:** Actual average spending calculated from the day of your first expense to today.
  * **Suggested/Day:** A dynamic "correction" metric that tells you exactly how much you can spend for the remaining days to stay on target.

* 🎨 **Visual Feedback & Progress**
  * **Smart Progress Bar:** A multi-state indicator that shifts colors based on your spending velocity:
    * 🟢 **Green to Indigo:** (Below 50%) – Safe zone.
    * 🟠 **Orange:** (50%–90%) – Warning zone.
    * 🔴 **Red:** (Above 90%) – Critical limit / Exceeded.
  * **Contextual Status:** Text insights (e.g., *"Excellent! Saving > 50%"* or *"⚠️ You have exceeded your limit!"*).

* 🛠️ **Transaction Management**
  * **Full CRUD Operations:** Add, edit, and delete income/budget records.
  * **Validation Layer:** Integrated error handling for:
    * Maximum amount limits
    * Required notes (mandatory when the income source is *Other*)
    * Month selection validation

* 🎁 **Wishlist Planner** *(Wishlist tab)*
  * **Add wishes** with an **item name**, **price**, **priority** (🔥 High / ⚡ Medium / 🍃 Low), an optional **target date** (*"by when do I want this?"*), an optional **monthly savings plan** and an optional **description** (up to **500 characters**, with a live counter). Adding and editing happen on a **full-page form**, not a pop-up.
  * **Clean list view:** every wish shows a round check button, its **title, priority badge, days left and amount**, plus a thin **progress bar** once you have saved money for it. The days-left label reads *"12 days left"*, *"Due today"* or *"Overdue by 3 days"* and turns **amber** (7 days or fewer) or **red** (overdue).
  * **Sorting** with the sort dropdown: *Priority: High → Low* (default), *Priority: Low → High*, *Amount: High → Low*, *Amount: Low → High* or *Nearest target date*. Pending wishes always stay above bought ones.
  * **Filter tabs:** *All* (shown by default), *Pending* and *Bought*, each with a count.
  * **Mark as bought** by tapping the round check button on a card (or the button on the details page) — it turns solid green (tap again to undo).
  * **Summary card & progress:** shows the **Wishlist Total**, how much you have **Saved** toward your pending wishes, the amount **Still Needed**, and a progress bar of how much of your pending wishlist is already funded.

  **💰 Savings per wish** *(new)*
  * **Tap any wish to open its full-page details screen** with a progress card (*saved so far / goal*, remaining amount, target date, time left) and a status chip: **On track**, **Behind plan**, **Ready to buy**, **Past target date** or **Bought**.
  * **Monthly plan:** set it in the wish's **add / edit form**. The form **suggests an amount** — *(price − already saved) ÷ months left until the target date* — and you can apply it with one tap. The details page then shows a **"Saved this month" progress bar** against the plan.
  * **Add money / Withdraw:** tap the **+** button in the *Savings history* header to open a **pop-up form** (like the other forms in the app) for deposits and withdrawals (amount, date, note). Quick buttons fill in your *monthly plan* or the *remaining* amount. Withdrawals can never exceed what is saved in that wish.
  * **Savings history:** entries are grouped by month, showing what you saved against your plan (✓ when the plan was met). Each entry has an **edit** (pencil) and a **delete** (trash) icon, so you can correct an amount, date or note later — the income balance is adjusted automatically.
  * **Automatically deducted from your income:** every amount you add to a wish is subtracted from the **Current Balance** on the **Income** tab (a note under the balance shows how much is set aside for the wishlist). Withdrawing, removing an entry or deleting a wish returns the money. A deposit cannot be larger than your available income balance. When you mark a wish as bought, the money stays deducted — it has been spent on that wish.
  * **Delete** a wish from its details page (the saved money is returned to your balance after a confirmation).

  **⬅️ Back button behaviour**
  * The details page, the add/edit wish form and the add/edit-money pop-up all use the browser history, so the **phone's back button, the browser back button and the top-bar back arrow** go back **one step** — closing the pop-up, or returning from details to the wishlist — instead of closing the app. Saving a new wish opens its details page, and Back from there returns to the list.

  * Wishlist data (including each wish's plan and savings history) is stored in LocalStorage and included in **JSON export/import** and **Cloud Backup**. Older backups and wishes without a plan or savings keep working.

---

### 6. **Settings View**

Provides customization and utility options for better personalization:

* 🎨 **Theme Mode Toggle** — Switch between **Dark** and **Light** modes
* ⬇️ **Download Data** — Export expenses in **PDF**, **JSON**, or **Excel** formats within a selected date range. Users can also choose **All Data** to export every expense record
* 📤 **Import Data** — Upload and import expense data into the application
* 🔄 **Update App** — Update the application to the latest available version
* ☁️ **Data Backup** — Enable automatic or manual data backup for data safety. When enabled, a backend API runs automatically in the background to upload your data to the database.
* ❓ **[Help & Support](https://exwise.vercel.app/help)** — Opens the help page for FAQs, guides, and customer support
* ➕ **Add Category** — Create custom categories for better expense organization
* ✏️ **Edit Category** — Update or rename existing categories
* ❌ **Delete Category** — Remove unused or incorrect categories

---

## ☁️ 7. Cloud Backup View

The **Cloud Backup** page provides secure cloud synchronization and backup management for your financial data.
This page can be accessed from **Settings → Cloud Backup** and helps users protect their data against device loss, app reinstall, or accidental deletion.

### 🔐 Key Features

#### ✅ Auto Backup

* Enables **automatic periodic backup** of user data to the cloud.
* Once enabled, the app automatically uploads updated data in the background.
* Users can toggle this option anytime.

#### ☁️ Cloud Synchronization

* Allows users to **manually sync current local data to the cloud**.
* Useful when:

  * You want an instant backup.
  * You updated important data recently.
* Includes a loading indicator during sync.

#### 🔑 Get Backup Key

* Retrieves a **secure cloud backup key** linked to the user’s stored data.
* This key is required to restore data later.
* Users can:

  * View the key securely in a modal.
  * Copy it to clipboard for safekeeping.

> ⚠️ Important: Keep this key safe. Without it, data restoration may not be possible.

#### 🔄 Restore From Backup Key

* Allows users to **restore data from the cloud** using their backup key.
* Process includes:

  * Entering the backup key.
  * Confirming restoration.
  * Automatic replacement of current local data with cloud data.
* Includes:

  * Data validation before restore.
  * Automatic rollback if restoration fails.

---

### 🔒 Data Safety Measures

* Backup key–based authentication ensures secure data access.
* Local data is backed up before restore to prevent accidental loss.
* Invalid or corrupted backup data is rejected automatically.

---

### 📌 Typical Usage Flow

1. Enable **Auto Backup** for continuous protection.
2. Use **Sync to Cloud** before switching devices.
3. Save your **Backup Key** securely.
4. Use **Restore from Backup Key** when reinstalling or changing devices.


## 🤖 8. AI Assistant

Ask questions about your expenses in a chat. This option appears only for users who have AI access enabled.

---

## 📱 Mobile-First Design

* The application is specifically designed for **mobile devices**.
* Features responsive components, intuitive touch controls, and visually appealing UI optimized for small screens.
* Not intended for laptop or desktop usage (though it works as PWA).

---

## 🗃️ Data Storage

All user data is stored using the **browser’s LocalStorage API**, ensuring:

* ✅ No need for a backend or server
* ⚡ Fast read/write operations
* 🔒 Data stays on the user's device for privacy and control

---

## 📈 User Flow Summary

1. **Launch App** → View Expense Graphs (Toggle between Month/Day).
2. **Add Expenses** via the ➕ tab.
3. Navigate to:

   * **Calendar** to view per-date expenses.
   * **List** for detailed log with **search, filter, and sort** options.
   * **Financial Dashboard** to switch between **Income**, **Budget**, **Savings** and **Wishlist**.
   * **Settings** for customization.

---

## 📄 Code Documentation

For developers and contributors, detailed code-level documentation is available here:
👉 [Documentation](https://devnamdev2003.github.io/angular-expense-tracker/documentation/)

---

## 🖼️ Screenshots

<div style="
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    justify-items: center;
    padding: 16px;
">
    <img src="https://exwise.vercel.app/assets/appScreenshot/home.jpg" alt="home" style="width: 200px; border-radius: 8px;">
    <img src="https://exwise.vercel.app/assets/appScreenshot/add.jpg" alt="add" style="width: 200px; border-radius: 8px;">
    <img src="https://exwise.vercel.app/assets/appScreenshot/calendar.jpg" alt="calendar" style="width: 200px; border-radius: 8px;">
    <img src="https://exwise.vercel.app/assets/appScreenshot/settings.jpg" alt="settings" style="width: 200px; border-radius: 8px;">
    <img src="https://exwise.vercel.app/assets/appScreenshot/budget.jpg" alt="budget" style="width: 200px; border-radius: 8px;">
    <img src="https://exwise.vercel.app/assets/appScreenshot/list.jpg" alt="list" style="width: 200px; border-radius: 8px;">
</div>