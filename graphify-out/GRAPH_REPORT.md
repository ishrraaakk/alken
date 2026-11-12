# Graph Report - alken  (2026-11-12)

## Corpus Check
- Corpus is ~39,291 words - fits in a single context window. You may not need a graph.

## Summary
- 213 nodes · 460 edges · 17 communities (14 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Dependencies & Config
- Swipe Row Animation
- Shop & Branched Menu
- Core App & Pages
- Repair Booking & GlideSelect
- Gradient ASCII Effect
- Auth & Account Flow
- 3D Cursor Grid
- Product Database
- Header & Wishlist
- Cart & Product Detail
- Checkout Flow
- Shop Filters Persistence
- Order Tracking
- Product Quick View
- Teardown Script

## God Nodes (most connected - your core abstractions)
1. `react` - 27 edges
2. `App()` - 21 edges
3. `SwipeRow` - 16 edges
4. `ProductDB` - 13 edges
5. `GlideSelect()` - 11 edges
6. `GradientASCII()` - 10 edges
7. `CartState` - 10 edges
8. `CursorGridBackground` - 10 edges
9. `AuthDB` - 8 edges
10. `Shop()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `CursorGridBackgroundComponent()`  [EXTRACTED]
  src/App.jsx → src/components/CursorGridBackground.jsx
- `App()` --calls--> `Header()`  [EXTRACTED]
  src/App.jsx → src/components/Header.jsx
- `App()` --calls--> `saveShopFilters()`  [EXTRACTED]
  src/App.jsx → src/lib/shop-filters.js
- `App()` --calls--> `Account()`  [EXTRACTED]
  src/App.jsx → src/pages/Account.jsx
- `App()` --calls--> `Admin()`  [EXTRACTED]
  src/App.jsx → src/pages/Admin.jsx

## Import Cycles
- None detected.

## Communities (17 total, 3 thin omitted)

### Community 0 - "Dependencies & Config"
Cohesion: 0.07
Nodes (36): dependencies, framer-motion@^14.10.0, gsap@^3.15.1, @hugeicons/react@^1.1.10, lucide-react@^1.70.0, react@^19.3.1, react-dom@^19.3.1, @react-three/drei@^10.7.9 (+28 more)

### Community 1 - "Swipe Row Animation"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 2 - "Shop & Branched Menu"
Cohesion: 0.16
Nodes (17): @hugeicons/core-free-icons@^4.4.0, @hugeicons/core-free-icons, BranchedMenu(), DEFAULT_ITEMS, renderIcon(), toSet(), CollapsibleSection(), DEFAULT_OPEN (+9 more)

### Community 3 - "Core App & Pages"
Cohesion: 0.16
Nodes (10): App(), parseRoute(), CartDrawer(), Footer(), Reveal(), About(), IMG, Home() (+2 more)

### Community 4 - "Repair Booking & GlideSelect"
Cohesion: 0.19
Nodes (12): DEFAULT_OPTIONS, GlideSelect(), norm(), SIZES, textOf(), typeaheadIndex(), REPAIR_DB, Admin() (+4 more)

### Community 5 - "Gradient ASCII Effect"
Cohesion: 0.23
Nodes (12): buildAtlas(), clamp(), CLICK_EFFECTS, compile(), createTarget(), DEFAULT_COLORS, GradientASCII(), link() (+4 more)

### Community 6 - "Auth & Account Flow"
Cohesion: 0.27
Nodes (8): HASH_TO_VIEW, VIEW_TO_HASH, SignIn(), AuthDB, Account(), formatPrice(), ORDER_STAGES, OrderConfirmation()

### Community 7 - "3D Cursor Grid"
Cohesion: 0.29
Nodes (3): CursorGridBackgroundComponent(), CursorGridBackground, initCursorGrid()

### Community 8 - "Product Database"
Cohesion: 0.18
Nodes (7): CANONICAL_CATEGORIES, customProducts, DB_CATEGORIES, DB_PRODUCTS, _inventoryOverrides, LOW_STOCK_THRESHOLD, removedSet

### Community 9 - "Header & Wishlist"
Cohesion: 0.33
Nodes (7): react, Header(), formatPrice(), WishlistDropdown(), formatPrice(), Wishlist(), WishlistState

### Community 10 - "Cart & Product Detail"
Cohesion: 0.42
Nodes (4): CartState, ProductDB, formatPrice(), ProductDetail()

### Community 11 - "Checkout Flow"
Cohesion: 0.29
Nodes (7): BANGLADESH_DIVISIONS, CheckoutPage(), DELIVERY_METHODS, DISTRICTS_BY_DIVISION, formatPrice(), PAYMENT_METHODS, STEPS

### Community 12 - "Shop Filters Persistence"
Cohesion: 0.60
Nodes (3): defaults(), loadShopFilters(), saveShopFilters()

### Community 13 - "Order Tracking"
Cohesion: 0.40
Nodes (4): MOCK_ORDERS, QUICK_DEMOS, STEPS, TrackOrderPage()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Header & Wishlist` to `Dependencies & Config`, `Shop & Branched Menu`, `Core App & Pages`, `Repair Booking & GlideSelect`, `Gradient ASCII Effect`, `Auth & Account Flow`, `3D Cursor Grid`, `Product Database`, `Cart & Product Detail`, `Checkout Flow`, `Order Tracking`, `Product Quick View`?**
  _High betweenness centrality (0.378) - this node is a cross-community bridge._
- **Should `Dependencies & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.07422402159244265 - nodes in this community are weakly interconnected._