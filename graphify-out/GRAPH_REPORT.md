# Graph Report - alken  (2026-11-06)

## Corpus Check
- Corpus is ~25,082 words - fits in a single context window. You may not need a graph.

## Summary
- 190 nodes · 367 edges · 14 communities (7 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- App Pages & Components
- Data Cart & Auth
- Package & Build
- SwipeRow Animation (src)
- SwipeRow Animation (root)
- Product Database
- Cursor Grid (root)
- Cursor Grid (src)
- HTML Entry / Brand
- AuthDB (root copy)
- CartState (root copy)
- Repair Database

## God Nodes (most connected - your core abstractions)
1. `App()` - 16 edges
2. `SwipeRow` - 16 edges
3. `SwipeRow` - 16 edges
4. `react` - 15 edges
5. `CursorGridBackground` - 10 edges
6. `GlideSelect()` - 9 edges
7. `CursorGridBackground` - 8 edges
8. `AuthDB` - 7 edges
9. `CartState` - 6 edges
10. `ProductDB` - 6 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `Home()`  [EXTRACTED]
  src/App.jsx → src/pages/Home.jsx
- `RepairServices()` --calls--> `Reveal()`  [EXTRACTED]
  src/pages/RepairServices.jsx → src/components/Reveal.jsx
- `initCursorGrid()` --calls--> `CursorGridBackground`  [EXTRACTED]
  src/utils/cursor-grid-loader.js → src/cursor-grid.js
- `App()` --calls--> `CartDrawer()`  [EXTRACTED]
  src/App.jsx → src/components/CartDrawer.jsx
- `App()` --calls--> `Checkout()`  [EXTRACTED]
  src/App.jsx → src/components/Checkout.jsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Vite React Entry Flow** — index_alken_tech_services, index_main_jsx, index_root [EXTRACTED 1.00]

## Communities (14 total, 7 thin omitted)

### Community 0 - "App Pages & Components"
Cohesion: 0.10
Nodes (27): App(), HASH_TO_VIEW, VIEW_TO_HASH, viewFromHash(), CartDrawer(), Checkout(), CursorGridBackgroundComponent(), Footer() (+19 more)

### Community 1 - "Data Cart & Auth"
Cohesion: 0.16
Nodes (13): react, AuthDB, CartState, Reveal(), CANONICAL_CATEGORIES, customProducts, DB_CATEGORIES, DB_PRODUCTS (+5 more)

### Community 2 - "Package & Build"
Cohesion: 0.09
Nodes (21): dependencies, @hugeicons/core-free-icons, @hugeicons/react, react, react-dom, devDependencies, vite, @vitejs/plugin-react (+13 more)

### Community 3 - "SwipeRow Animation (src)"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 4 - "SwipeRow Animation (root)"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 6 - "Product Database"
Cohesion: 0.17
Nodes (7): CANONICAL_CATEGORIES, customProducts, DB_CATEGORIES, DB_PRODUCTS, _inventoryOverrides, ProductDB, removedSet

### Community 9 - "HTML Entry / Brand"
Cohesion: 0.33
Nodes (6): ALKEN TECH SERVICES, Premium ultra-modern global store foundation, Inter Font, Main JSX Entry (/src/main.jsx), React Root Mount Point, Website Design & Development

## Knowledge Gaps
- **4 isolated node(s):** `Website Design & Development`, `Premium ultra-modern global store foundation`, `React Root Mount Point`, `Inter Font`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 64 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Data Cart & Auth` to `App Pages & Components`, `Package & Build`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `Website Design & Development`, `Premium ultra-modern global store foundation`, `React Root Mount Point` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Pages & Components` be split into smaller, more focused modules?**
  _Cohesion score 0.10099573257467995 - nodes in this community are weakly interconnected._
- **Why does `CursorGridBackground` connect `Cursor Grid (src)` to `App Pages & Components`, `Stylesheets & Entry`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `Package & Build` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Stylesheets & Entry` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._