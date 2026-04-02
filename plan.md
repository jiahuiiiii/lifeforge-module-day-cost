# Feature Proposal: Day Cost

## 📌 Overview

This proposal introduces a comprehensive **Personal Asset & Inventory Management** module for LifeForge. Inspired by dedicated digital vault apps, this module will allow users to track physical items, digital subscriptions, warranties, financial depreciation, and personal notes related to their belongings.

Integrating this into LifeForge provides users with a centralized hub for their personal physical and digital assets, perfectly complementing the app's life-management goals.

---

## ✨ Core Features

Based on standard inventory management flows, the module is divided into four main pillars:

### 1. Asset Dashboard & Storage

- **Total Valuation:** A financial summary showing total asset value, item counts, and calculated daily usage cost/depreciation.
- **Item Cards:** Visual cards displaying purchase price, current value, and days owned.
- **Storage Boxes (Locations):** Spatial organization allowing users to assign items to specific nested locations (e.g., _Home > Bedroom > Wardrobe_).

### 2. Analytics & Lifecycles

- **Visual Breakdowns:** Donut charts showing asset distribution by category (e.g., Transport, Digital, Beauty, Furniture).
- **Calendar View:** A monthly calendar visualizing item lifecycles, plotting purchase dates, and highlighting upcoming warranty expirations.

### 3. Subscriptions & Wishlists

- **Digital Subscriptions:** Tracking for recurring services, billing cycles, and automated renewal alerts.
- **Wishlist (Hearted Items):** A dedicated space to track planned purchases and their estimated costs.

### 4. Engagement & Reminders

- **Custom Reminders:** Push/email alerts for warranty expirations, subscription renewals, or scheduled maintenance.
- **Item Journal (Timeline):** A timeline attached to specific items to log repairs, write personal reviews, or track thoughts over time.

---

## 🗄️ Proposed Database Schema

To support these features, we will need to introduce the following entities.

Here is a simplified schema representation (adaptable to Prisma/TypeORM):

```prisma
model Item {
  id                String    @id @default(uuid())
  name              String
  type              ItemType  // PHYSICAL, SUBSCRIPTION, WISHLIST
  price             Float
  purchaseDate      DateTime?
  warrantyEndDate   DateTime?
  status            Status    // ACTIVE, SOLD, BROKEN, WISHED
  imageUrl          String?

  categoryId        String
  category          Category  @relation(fields: [categoryId], references: [id])

  locationId        String?
  location          Location? @relation(fields: [locationId], references: [id])

  logs              ItemLog[]
  reminders         Reminder[]
}

model Category {
  id          String  @id @default(uuid())
  name        String
  icon        String?
  colorHex    String?
  items       Item[]
}

model Location {
  id               String     @id @default(uuid())
  name             String
  icon             String?
  parentLocationId String?    // For nested storage (e.g., Box inside a Closet)
  items            Item[]
}

model SubscriptionDetails {
  id              String   @id @default(uuid())
  itemId          String   @unique
  billingCycle    Cycle    // MONTHLY, YEARLY
  nextBillingDate DateTime
  autoRenew       Boolean  @default(true)
}

model ItemLog {
  id          String   @id @default(uuid())
  itemId      String
  logDate     DateTime @default(now())
  content     String
  sentiment   String?  // GOOD, BAD, NEUTRAL
}

model Reminder {
  id          String   @id @default(uuid())
  itemId      String
  triggerDate DateTime
  message     String
  isNotified  Boolean  @default(false)
}

```

---

## 🏗️ Technical Architecture

### Backend API (Controllers/Routers)

- **`AssetController`:** Handles CRUD for items. Includes logic to calculate daily depreciation (Formula: `price / days_owned`).
- **`LocationController`:** Manages storage locations and retrieves items by nested box IDs.
- **`AnalyticsController`:** Aggregates data for charts (e.g., `SUM(price) GROUP BY category`).
- **`Cron Service`:** A background job that runs daily to scan the `Reminder` and `SubscriptionDetails` tables to dispatch notifications via LifeForge's existing alert system.

### Frontend UI/UX

- **Overview Tab:** Sticky header with total value metrics; grid layout for item cards.
- **Boxes Tab:** Folder-like interface for spatial navigation.
- **Stats Tab:** Utilizes a charting library (e.g., Recharts, Chart.js) for visual data.
- **Calendar Tab:** Uses `react-big-calendar` or similar to map `purchaseDate` and `warrantyEndDate`.
- **Item Detail Slide-out:** A modal showing item stats, edit forms, and the item's historical `ItemLog`.

---

## 🚀 Implementation Phases

To keep Pull Requests manageable, I propose building this in four phases:

- **Phase 1: Core Inventory (MVP)**
- Setup `Item`, `Category`, and `Location` schemas.
- Build basic CRUD APIs and the main Dashboard/Storage Box UI.

- **Phase 2: Financials & Analytics**
- Implement depreciation logic and the Analytics Controller.
- Build the Charts UI.

- **Phase 3: Subscriptions & Calendar**
- Add `SubscriptionDetails` schema and logic.
- Implement the Calendar and List views for recurring items.

- **Phase 4: Engagement (Reminders & Logs)**
- Add the `ItemLog` and `Reminder` schemas.
- Implement cron jobs for alerts and build the Item Journal UI.
