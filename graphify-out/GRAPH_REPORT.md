# Graph Report - alken  (2026-11-08)

## Corpus Check
- Corpus is ~32,912 words - fits in a single context window. You may not need a graph.

## Summary
- 230 nodes · 448 edges · 16 communities (9 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14

## God Nodes (most connected - your core abstractions)
1. `react` - 20 edges
2. `App()` - 16 edges
3. `SwipeRow` - 16 edges
4. `SwipeRow` - 16 edges
5. `GradientASCII()` - 10 edges
6. `CursorGridBackground` - 10 edges
7. `GlideSelect()` - 9 edges
8. `CursorGridBackground` - 8 edges
9. `AuthDB` - 7 edges
10. `Reveal()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `CursorGridBackgroundComponent()`  [EXTRACTED]
  src/App.jsx → src/components/CursorGridBackground.jsx
- `App()` --calls--> `About()`  [EXTRACTED]
  src/App.jsx → src/pages/About.jsx
- `App()` --calls--> `Contact()`  [EXTRACTED]
  src/App.jsx → src/pages/Contact.jsx
- `App()` --calls--> `Home()`  [EXTRACTED]
  src/App.jsx → src/pages/Home.jsx
- `FilterSidebar()` --calls--> `BranchedMenu()`  [EXTRACTED]
  src/components/FilterSidebar.jsx → src/components/BranchedMenu.jsx

## Import Cycles
- None detected.

## Communities (16 total, 7 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.11
Nodes (26): react, App(), HASH_TO_VIEW, VIEW_TO_HASH, viewFromHash(), AuthDB, CartState, CartDrawer() (+18 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (36): dependencies, framer-motion@^14.10.0, gsap@^3.15.1, @hugeicons/react@^1.1.10, lucide-react@^1.70.0, react@^19.3.1, react-dom@^19.3.1, @react-three/drei@^10.7.9 (+28 more)

### Community 2 - "Community 2"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 3 - "Community 3"
Cohesion: 0.22
Nodes (7): _clamp(), onContrastingText(), _project(), _rubber(), SwipeRow, _unrubber(), _vel()

### Community 4 - "Community 4"
Cohesion: 0.16
Nodes (16): buildAtlas(), clamp(), CLICK_EFFECTS, compile(), createTarget(), DEFAULT_COLORS, GradientASCII(), link() (+8 more)

### Community 5 - "Community 5"
Cohesion: 0.19
Nodes (11): DEFAULT_OPTIONS, GlideSelect(), norm(), SIZES, textOf(), typeaheadIndex(), FIELD_ANCHORS, STEPS (+3 more)

### Community 7 - "Community 7"
Cohesion: 0.29
Nodes (3): CursorGridBackgroundComponent(), CursorGridBackground, initCursorGrid()

### Community 8 - "Community 8"
Cohesion: 0.17
Nodes (7): CANONICAL_CATEGORIES, customProducts, DB_CATEGORIES, DB_PRODUCTS, _inventoryOverrides, ProductDB, removedSet

### Community 9 - "Community 9"
Cohesion: 0.29
Nodes (7): @hugeicons/core-free-icons@^4.4.0, @hugeicons/core-free-icons, BranchedMenu(), DEFAULT_ITEMS, renderIcon(), toSet(), DEFAULT_PRICE_RANGE

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 0` to `Community 1`, `Community 4`, `Community 5`, `Community 7`, `Community 9`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11097560975609756 - nodes in this community are weakly interconnected._
- **Why does `react-dom` connect `Community 1` to `Community 6`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07422402159244265 - nodes in this community are weakly interconnected._
- **Should `Community 6` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._