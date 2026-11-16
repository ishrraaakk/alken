# Graph Report - alken  (2026-11-15)

## Corpus Check
- Corpus is ~43,217 words - fits in a single context window. You may not need a graph.

## Summary
- 275 nodes · 488 edges · 43 communities (10 shown, 33 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.99)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- App Router & Repair Context
- Checkout & Product Components
- UI Components (Select, Menu, Filter)
- Project Docs & Config
- Package Dependencies
- Swipe Row Utility
- Gradient ASCII & Visual Effects
- Repair Booking Flow
- Cursor Grid Background
- React & 3D Dependencies
- HF Teardown Script
- NPM Install Command
- User Preferences
- Motherboard Teardown Layer 1
- ALKEN TECH Brand
- Teardown Series Metadata
- Motherboard Container Visual
- Teardown Series (Layer 1)
- Motherboard Teardown Layer 2
- ALKEN TECH Brand (Layer 2)
- Teardown Series Metadata (Layer 2)
- Inner Content Panel
- Motherboard Exploded Assembly
- Background Rectangle (Layer 3)
- Content Frame (Layer 3)
- Main Title (Layer 3)
- SVG Canvas (Layer 3)
- Subtitle (Layer 3)
- Motherboard Teardown Layer 4
- ALKEN TECH Brand (Layer 4)
- Teardown Series Metadata (Layer 4)
- Main Container (Layer 4)
- Teardown Series (Layer 4)
- Rounded Rectangle (Layer 5)
- SVG Canvas (Layer 5)
- Text Label (Layer 5)
- Rect (Layer 6)
- SVG Canvas (Layer 6)
- Text (Layer 6)

## God Nodes (most connected - your core abstractions)
1. `react` - 26 edges
2. `App()` - 22 edges
3. `SwipeRow` - 16 edges
4. `ALKEN Tech Services` - 15 edges
5. `ProductDB` - 13 edges
6. `GlideSelect()` - 11 edges
7. `GradientASCII()` - 10 edges
8. `CartState` - 10 edges
9. `CursorGridBackground` - 10 edges
10. `AuthDB` - 8 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `CursorGridBackgroundComponent()`  [EXTRACTED]
  src/App.jsx → src/components/CursorGridBackground.jsx
- `App()` --calls--> `Header()`  [EXTRACTED]
  src/App.jsx → src/components/Header.jsx
- `App()` --calls--> `About()`  [EXTRACTED]
  src/App.jsx → src/pages/About.jsx
- `App()` --calls--> `Admin()`  [EXTRACTED]
  src/App.jsx → src/pages/Admin.jsx
- `App()` --calls--> `BookRepair()`  [EXTRACTED]
  src/App.jsx → src/pages/BookRepair.jsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **sha256:README.md|tech-stack|group** — sha256:README.md|ALKEN Tech Services|project, sha256:README.md|Vite|concept, sha256:README.md|React|concept [INFERRED 1.00]
- **sha256:README.md|features|group** — sha256:README.md|ALKEN Tech Services|project, sha256:README.md|shop|feature, sha256:README.md|repair booking|feature, sha256:README.md|account|feature, sha256:README.md|admin|feature [INFERRED 1.00]
- **sha256:README.md|project-structure|group** — sha256:README.md|src/|module, src_main, src_app, sha256:README.md|components/|module, sha256:README.md|pages/|module, sha256:README.md|lib/|module, sha256:README.md|utils/|module, sha256:README.md|styles/|module [INFERRED 1.00]
- **sha256:index.html|font-stack|group** — sha256:index.html|ALKEN TECH SERVICES|concept, sha256:index.html|Instrument Serif|concept, sha256:index.html|Inter|concept, sha256:index.html|Outfit|concept, sha256:index.html|Plus Jakarta Sans|concept [INFERRED 1.00]

## Communities (43 total, 33 thin omitted)

### Community 0 - "App Router & Repair Context"
Cohesion: 0.09
Nodes (29): framer-motion, App(), HASH_TO_VIEW, parseRoute(), RepairSelectionContext, RepairSelectionProvider(), VIEW_TO_HASH, CartDrawer() (+21 more)

### Community 1 - "Checkout & Product Components"
Cohesion: 0.11
Nodes (21): react, Header(), formatPrice(), ProductQuickView(), formatPrice(), WishlistDropdown(), CartState, CANONICAL_CATEGORIES (+13 more)

### Community 2 - "UI Components (Select, Menu, Filter)"
Cohesion: 0.12
Nodes (24): @hugeicons/core-free-icons, @hugeicons/react, BranchedMenu(), DEFAULT_ITEMS, renderIcon(), toSet(), CollapsibleSection(), DEFAULT_OPEN (+16 more)

### Community 3 - "Project Docs & Config"
Cohesion: 0.07
Nodes (27): react-dom, ALKEN Tech Services, React, URL Hash Routing, Vite, Account, Admin, components/ (+19 more)

### Community 4 - "Package Dependencies"
Cohesion: 0.10
Nodes (22): devDependencies, vite, @vitejs/plugin-react, name, private, scripts, build, dev (+14 more)

### Community 5 - "Swipe Row Utility"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 6 - "Gradient ASCII & Visual Effects"
Cohesion: 0.16
Nodes (16): buildAtlas(), clamp(), CLICK_EFFECTS, compile(), createTarget(), DEFAULT_COLORS, GradientASCII(), link() (+8 more)

### Community 7 - "Repair Booking Flow"
Cohesion: 0.21
Nodes (10): lucide-react, useRepairSelection(), REPAIR_DB, BookRepair(), FIELD_ANCHORS, STEPS, AppleMacIcon(), deviceIconMap (+2 more)

### Community 8 - "Cursor Grid Background"
Cohesion: 0.29
Nodes (3): CursorGridBackgroundComponent(), CursorGridBackground, initCursorGrid()

### Community 9 - "React & 3D Dependencies"
Cohesion: 0.18
Nodes (11): dependencies, framer-motion, gsap, @hugeicons/core-free-icons, @hugeicons/react, lucide-react, react, react-dom (+3 more)

## Knowledge Gaps
- **51 isolated node(s):** `gsap`, `Vite`, `React`, `Shop`, `Repair Booking` (+46 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Checkout & Product Components` to `App Router & Repair Context`, `UI Components (Select, Menu, Filter)`, `Package Dependencies`, `Gradient ASCII & Visual Effects`, `Repair Booking Flow`, `Cursor Grid Background`?**
  _High betweenness centrality (0.249) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `ALKEN Tech Services` (e.g. with `React` and `URL Hash Routing`) actually correct?**
  _`ALKEN Tech Services` has 15 INFERRED edges - model-reasoned connections that need verification._
- **What connects `gsap`, `Vite`, `React` to the rest of the system?**
  _51 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Router & Repair Context` be split into smaller, more focused modules?**
  _Cohesion score 0.08846153846153847 - nodes in this community are weakly interconnected._
- **Why does `src/` connect `Project Docs & Config` to `App Router & Repair Context`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `Checkout & Product Components` be split into smaller, more focused modules?**
  _Cohesion score 0.10634920634920635 - nodes in this community are weakly interconnected._
- **Why does `ALKEN Tech Services` connect `Project Docs & Config` to `Package Dependencies`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._