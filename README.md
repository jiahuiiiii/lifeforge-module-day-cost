# Day Cost

> Track the daily average cost of your physical possessions

Day Cost helps you understand the true cost of ownership — not just what you paid, but what each item costs you _per day_ based on how long you've owned it and how often you use it. It also tracks your recurring subscriptions, organizes your belongings by storage box, logs personal notes about your items, and manages your wishlist.

---

## Overview

<!-- 📸 IMAGE: Full-page screenshot of the Dashboard showing the welcome/overview state with a few items added. Good for a hero shot. -->

![Dashboard Overview](docs/images/dashboard.png)

---

## Features

### Dashboard

Get a quick snapshot of your tracked possessions — total asset value, item count, and average cost per day.

<!-- 📸 IMAGE: Screenshot of the Dashboard page with some stat cards visible (total value, item count, avg daily cost). -->

![Dashboard](docs/images/dashboard-stats.png)

---

### Items & Boxes

Add physical items with purchase date, price, category, location, usage count, warranty expiry, and a personal rating. Organize items by storage box/location for easy retrieval.

<!-- 📸 IMAGE: Screenshot of the Items list (grid or list view) showing a few item cards with name, price, and daily cost. -->

![Items List](docs/images/items-list.png)

<!-- 📸 IMAGE: Screenshot of the Add/Edit Item modal with all fields filled in (name, brand, price, purchase date, warranty date, etc.). -->

![Add Item Modal](docs/images/item-modal.png)

<!-- 📸 IMAGE: Screenshot of the Boxes page showing storage locations with items grouped inside each box. -->

![Boxes](docs/images/boxes.png)

---

### Subscriptions

Track recurring digital services (monthly or yearly). See the estimated monthly and daily cost across all subscriptions, and mark payments when they're made to automatically advance the next billing date.

<!-- 📸 IMAGE: Screenshot of the Subscriptions page showing a few service cards (e.g. Netflix, Spotify) with billing cycle, days until renewal badge, and the "Mark as Paid" button. -->

![Subscriptions](docs/images/subscriptions.png)

---

### Wishlist

Keep a list of items you plan to purchase. Mark items as "To Buy" or "Bought", add an estimated price and target date, and assign a category.

<!-- 📸 IMAGE: Screenshot of the Wishlist page with both "To Buy" and "Bought" sections visible, showing item cards. -->

![Wishlist](docs/images/wishlist.png)

---

### Journal

Write personal notes and logs about your items using Markdown. Reference one or more items (including wishlist items) per entry. Entries are grouped by year and date for easy browsing.

<!-- 📸 IMAGE: Screenshot of the Journal page showing a few log entries with markdown-rendered content, item chips, and the year/date separators. -->

![Journal](docs/images/journal.png)

<!-- 📸 IMAGE: Screenshot of the Add Journal Entry modal with the markdown textarea, date picker, and multi-item selector open. -->

![Journal Modal](docs/images/journal-modal.png)

---

### Reports

Visualize your asset distribution across categories with a donut chart, legend, and per-category breakdown cards with progress bars. Switch to Calendar view to see purchase dates, warranty expiries, and subscription renewals in a monthly calendar.

<!-- 📸 IMAGE: Screenshot of the Reports tab showing the donut chart + legend side by side, and the category breakdown cards below. -->

![Reports Chart](docs/images/reports-chart.png)

<!-- 📸 IMAGE: Screenshot of the Calendar tab with dots visible on dates that have purchases, warranty expiries, or subscription renewals. -->

![Reports Calendar](docs/images/reports-calendar.png)

---

## Supported Languages

| Language              | Code    |
| --------------------- | ------- |
| English               | `en`    |
| Malay                 | `ms`    |
| Chinese (Simplified)  | `zh-CN` |
| Chinese (Traditional) | `zh-TW` |

---

## Tech Stack

| Layer             | Technology                      |
| ----------------- | ------------------------------- |
| Frontend          | React, TypeScript, Tailwind CSS |
| Component Library | `lifeforge-ui`                  |
| Backend           | Bun, forge RPC                  |
| Database          | PocketBase                      |
| Markdown          | `react-markdown` + `remark-gfm` |

---

## Module Structure

```
lifeforge--day-cost/
├── client/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard/
│       │   ├── Boxes/
│       │   ├── Items/
│       │   ├── Journal/
│       │   ├── Reports/
│       │   ├── Subscriptions/
│       │   └── Wishlist/
│       └── components/
│           ├── ModifyItemModal.tsx
│           ├── ModifyItemLogModal.tsx
│           ├── ModifySubscriptionModal.tsx
│           ├── ModifyWishlistModal.tsx
│           └── ModifyCategoryModal.tsx
├── server/
│   └── routes/
│       ├── analytics.ts
│       ├── categories.ts
│       ├── currency.ts
│       ├── itemLogs.ts
│       ├── items.ts
│       ├── locations.ts
│       ├── subscriptions.ts
│       └── wishlist.ts
└── locales/
    ├── en.json
    ├── ms.json
    ├── zh-CN.json
    └── zh-TW.json
```
