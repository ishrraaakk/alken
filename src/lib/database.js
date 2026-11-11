/* ============================================================
   CROUTO ALPHA — INTERNAL PRODUCT DATABASE
   Secure internal collection. Read-only on the front-end.
   Fields per record: id, title, description, price,
   category, brand, imageUrl, stock

   Excludes cart addition / checkout logic by design.
   ============================================================ */

export const DB_PRODUCTS = [
  /* —— Keyboards —— */
  { id: "CA-KBD-001", title: "Monolith 75 Mechanical Keyboard", description: "Hot-swappable 75% board with linear switches, PBT keycaps, and tri-mode wireless.", price: 149, category: "Keyboard", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80&auto=format&fit=crop", stock: 24 },
  { id: "CA-KBD-002", title: "Monolith TKL Pro Wireless", description: "Tenkeyless gasket mount, south-facing RGB, 8000mAh battery, aluminum plate.", price: 189, category: "Keyboard", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80&auto=format&fit=crop", stock: 14 },
  { id: "CA-KBD-003", title: "Vertex Orbit 65 Hall Effect", description: "Magnetic switches, adjustable actuation, 8K polling, compact 65% layout.", price: 219, category: "Keyboard", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80&auto=format&fit=crop", stock: 9 },
  { id: "CA-KBD-004", title: "Apex Strike Full-Size RGB", description: "104-key membrane hybrid feel, per-key RGB, dedicated media row, USB-C.", price: 69, category: "Keyboard", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&q=80&auto=format&fit=crop", stock: 41 },
  { id: "CA-KBD-005", title: "Halo Ghost Low-Profile", description: "Low-profile mechanical, silent tactile, Bluetooth multipoint for desk + travel.", price: 129, category: "Keyboard", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1511467687778-d6d7acbdf2d6?w=800&q=80&auto=format&fit=crop", stock: 0 },
  { id: "CA-KBD-006", title: "Arctic Frost 98 Wireless", description: "98% layout with knob, tri-mode, gasket structure, pre-lubed cream switches.", price: 159, category: "Keyboard", brand: "Arctic", imageUrl: "https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?w=800&q=80&auto=format&fit=crop", stock: 17 },

  /* —— Mice —— */
  { id: "CA-MSE-001", title: "Vertex Wireless Mouse", description: "Ultralight 58g esports mouse, 26K DPI optical sensor, 90h battery per charge.", price: 89, category: "Mouse", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80&auto=format&fit=crop", stock: 38 },
  { id: "CA-MSE-002", title: "Vertex Pulse Mini", description: "Symmetrical 49g shell, PTFE skates, 2.4GHz + Bluetooth, USB-C dongle.", price: 79, category: "Mouse", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1615663245857-ac93bb7cde72?w=800&q=80&auto=format&fit=crop", stock: 22 },
  { id: "CA-MSE-003", title: "Monolith Track Pro", description: "Ergonomic right-hand shape, 8 programmable buttons, silent clicks for office.", price: 59, category: "Mouse", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1563297007-f6aa4c2e1a9a?w=800&q=80&auto=format&fit=crop", stock: 55 },
  { id: "CA-MSE-004", title: "Apex Dart Wired FPS", description: "Lightweight wired mouse, 1000Hz polling, Paracord cable, 5-button layout.", price: 39, category: "Mouse", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1605773527852-c546a8583260?w=800&q=80&auto=format&fit=crop", stock: 4 },
  { id: "CA-MSE-005", title: "Halo Drift Vertical Mouse", description: "Vertical ergonomic design to reduce wrist strain, dual-mode wireless.", price: 74, category: "Mouse", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80&auto=format&fit=crop", stock: 0 },

  /* —— CPU —— */
  { id: "CA-CPU-001", title: "Monolith Core i9-14900K", description: "24-core desktop processor, 6.0GHz boost. Unlocked for overclocking.", price: 549, category: "CPU", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80&auto=format&fit=crop", stock: 8 },
  { id: "CA-CPU-002", title: "Monolith Core i7-14700F", description: "20-core / 28-thread desktop CPU for gaming builds without iGPU.", price: 359, category: "CPU", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1591799264318-7e9ef8c67ef8?w=800&q=80&auto=format&fit=crop", stock: 15 },
  { id: "CA-CPU-003", title: "Aurora Ryzen 7 7800X3D", description: "8-core gaming champion with 3D V-Cache for high FPS titles.", price: 379, category: "CPU", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80&auto=format&fit=crop", stock: 11 },
  { id: "CA-CPU-004", title: "Aurora Ryzen 5 7600", description: "6-core AM5 processor with strong value for 1440p gaming.", price: 199, category: "CPU", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80&auto=format&fit=crop", stock: 27 },

  /* —— GPU —— */
  { id: "CA-GPU-001", title: "RTX 4070 Ti Super 16GB", description: "16GB GDDR6X graphics card, DLSS 3.5, triple-fan thermal design.", price: 849, category: "GPU", brand: "NVIDIA", imageUrl: "https://images.unsplash.com/photo-1591488328449-1d1ae441d47b?w=800&q=80&auto=format&fit=crop", stock: 5 },
  { id: "CA-GPU-002", title: "RTX 4060 Ti 8GB Twin Fan", description: "Efficient 1080p/1440p card with DLSS 3 and AV1 encode.", price: 399, category: "GPU", brand: "NVIDIA", imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80&auto=format&fit=crop", stock: 18 },
  { id: "CA-GPU-003", title: "RTX 4080 Super 16GB", description: "High-end 4K gaming GPU, triple axial fans, RGB accent shroud.", price: 1099, category: "GPU", brand: "NVIDIA", imageUrl: "https://images.unsplash.com/photo-1591488328449-1d1ae441d47b?w=800&q=80&auto=format&fit=crop", stock: 2 },
  { id: "CA-GPU-004", title: "Aurora RX 7800 XT 16GB", description: "Radeon 16GB card for rasterization-heavy titles at 1440p/4K.", price: 499, category: "GPU", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80&auto=format&fit=crop", stock: 7 },

  /* —— Prebuilt PCs —— */
  { id: "CA-PC-001", title: "Aurora Gaming PC — 4070 Ti", description: "Pre-built tower: i7-14700K, 32GB DDR5, 2TB NVMe, RTX 4070 Ti. Windows 11 ready.", price: 2199, category: "PC", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1587302912306-cf1ed9c33146?w=800&q=80&auto=format&fit=crop", stock: 3 },
  { id: "CA-PC-002", title: "Aurora Starter 4060 Build", description: "Ryzen 5 7600, 16GB DDR5, 1TB SSD, RTX 4060 — ready for 1080p/1440p.", price: 1299, category: "PC", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&q=80&auto=format&fit=crop", stock: 8 },
  { id: "CA-PC-003", title: "Monolith Creator Workstation", description: "i9-14900K, 64GB DDR5, RTX 4080 Super, 4TB storage for edit & 3D work.", price: 3499, category: "PC", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&q=80&auto=format&fit=crop", stock: 1 },
  { id: "CA-PC-004", title: "Halo Silent Office Tower", description: "Quiet SFF office PC, i5, 16GB RAM, 512GB SSD — no RGB, low noise.", price: 799, category: "PC", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800&q=80&auto=format&fit=crop", stock: 12 },

  /* —— Laptops —— */
  { id: "CA-LAP-001", title: "Monolith 16 Pro Laptop", description: "16-inch 2.5K 240Hz, i9-14900HX, RTX 4070, 32GB RAM. Aluminium unibody.", price: 2799, category: "Laptop", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80&auto=format&fit=crop", stock: 6 },
  { id: "CA-LAP-002", title: "Monolith 14 Air Ultrabook", description: "1.2kg magnesium chassis, OLED 2880×1800, all-day battery, Thunderbolt 4.", price: 1499, category: "Laptop", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80&auto=format&fit=crop", stock: 10 },
  { id: "CA-LAP-003", title: "Vertex Blade 15 Gaming", description: "15.6\" QHD 240Hz, RTX 4060, 16GB RAM, per-key RGB keyboard.", price: 1699, category: "Laptop", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80&auto=format&fit=crop", stock: 4 },
  { id: "CA-LAP-004", title: "Halo Book Go 13", description: "Budget Chromebook-class clamshell for students — 13\", 8GB, 256GB.", price: 449, category: "Laptop", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=800&q=80&auto=format&fit=crop", stock: 0 },

  /* —— Monitors —— */
  { id: "CA-MON-001", title: "Vertex 27 QD-OLED Monitor", description: "27-inch 4K QD-OLED, 240Hz, 0.03ms GTG, HDR400 True Black.", price: 1199, category: "Monitor", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop", stock: 9 },
  { id: "CA-MON-002", title: "Vertex 32 Ultrawide 1440p", description: "32:9 super ultrawide, 165Hz IPS, dual HDMI 2.1, height-adjust stand.", price: 699, category: "Monitor", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=800&q=80&auto=format&fit=crop", stock: 13 },
  { id: "CA-MON-003", title: "Apex View 24 165Hz", description: "24\" Full HD IPS gaming monitor, FreeSync, thin bezels, 1ms MPRT.", price: 159, category: "Monitor", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&q=80&auto=format&fit=crop", stock: 33 },
  { id: "CA-MON-004", title: "Monolith Studio 27 4K", description: "Color-accurate 4K IPS for creators, 99% DCI-P3, USB-C 90W charge.", price: 549, category: "Monitor", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop", stock: 7 },

  /* —— RAM —— */
  { id: "CA-RAM-001", title: "Apex 32GB DDR5 6000MHz Kit", description: "2×16GB DDR5-6000 CL30 desktop memory, XMP 3.0 / EXPO ready.", price: 129, category: "RAM", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1541029071515-84cc54e54dc5?w=800&q=80&auto=format&fit=crop", stock: 42 },
  { id: "CA-RAM-002", title: "Apex 64GB DDR5 6400 Kit", description: "2×32GB high-capacity kit for creators and VMs, RGB optional dim.", price: 249, category: "RAM", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80&auto=format&fit=crop", stock: 16 },
  { id: "CA-RAM-003", title: "Slate 16GB DDR4 3200 Kit", description: "2×8GB DDR4 value kit for upgrades — low profile, no RGB.", price: 49, category: "RAM", brand: "Slate", imageUrl: "https://images.unsplash.com/photo-1541029071515-84cc54e54dc5?w=800&q=80&auto=format&fit=crop", stock: 60 },
  { id: "CA-RAM-004", title: "Monolith SODIMM 32GB Laptop", description: "2×16GB DDR5-5600 SODIMM pack for laptop upgrades.", price: 119, category: "RAM", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80&auto=format&fit=crop", stock: 21 },

  /* —— Storage —— */
  { id: "CA-SSD-001", title: "Slate 2TB NVMe SSD", description: "Gen4 M.2 SSD, 7,400MB/s read, 6,800MB/s write. 5-year warranty.", price: 189, category: "Storage", brand: "Slate", imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80&auto=format&fit=crop", stock: 31 },
  { id: "CA-SSD-002", title: "Slate 1TB NVMe Gen4", description: "1TB M.2 2280, DRAM cache, ideal OS + games drive.", price: 99, category: "Storage", brand: "Slate", imageUrl: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800&q=80&auto=format&fit=crop", stock: 48 },
  { id: "CA-SSD-003", title: "Apex 4TB External USB-C", description: "Portable SSD, 1050MB/s, IP65 shell for field backups.", price: 329, category: "Storage", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1601737487794-dcaa0a0b4d66?w=800&q=80&auto=format&fit=crop", stock: 14 },
  { id: "CA-SSD-004", title: "Halo Archive 8TB HDD", description: "3.5\" 7200RPM desktop HDD for cold storage and media libraries.", price: 159, category: "Storage", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800&q=80&auto=format&fit=crop", stock: 19 },

  /* —— Motherboards —— */
  { id: "CA-MBD-001", title: "Monolith Z790 Gaming Motherboard", description: "ATX Z790, PCIe 5.0, Wi-Fi 6E, 4× M.2, 16+1+1 power phases.", price: 329, category: "Motherboard", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80&auto=format&fit=crop", stock: 14 },
  { id: "CA-MBD-002", title: "Monolith B760M Micro-ATX", description: "Compact Intel board with dual M.2, 2.5GbE, USB-C front header.", price: 159, category: "Motherboard", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80&auto=format&fit=crop", stock: 23 },
  { id: "CA-MBD-003", title: "Aurora X670E Creator", description: "AM5 flagship with PCIe 5.0 GPU + SSD, 10GbE, robust VRM.", price: 449, category: "Motherboard", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80&auto=format&fit=crop", stock: 6 },

  /* —— Cooling —— */
  { id: "CA-CLN-001", title: "Arctic 360mm AIO Liquid Cooler", description: "360mm radiator AIO with ARGB block, pre-applied paste, 3× 120mm fans.", price: 169, category: "Cooling", brand: "Arctic", imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80&auto=format&fit=crop", stock: 19 },
  { id: "CA-CLN-002", title: "Arctic Dual Tower Air Cooler", description: "Six heat pipes, dual 120mm fans, clears most ATX RAM kits.", price: 69, category: "Cooling", brand: "Arctic", imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80&auto=format&fit=crop", stock: 35 },
  { id: "CA-CLN-003", title: "Halo Quiet 120mm Case Fan 3-Pack", description: "Low-noise PWM fans with rubber mounts, daisy-chain cable.", price: 39, category: "Cooling", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80&auto=format&fit=crop", stock: 70 },
  { id: "CA-CLN-004", title: "Vertex Cryo 240 AIO", description: "Compact 240mm AIO for mid-tower gaming builds, LCD pump optional.", price: 129, category: "Cooling", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80&auto=format&fit=crop", stock: 3 },

  /* —— Cases —— */
  { id: "CA-CSE-001", title: "Halo Panoramic PC Case", description: "Tempered-glass panoramic case, 3× 140mm ARGB, up to 420mm GPU, USB-C front.", price: 199, category: "Case", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80&auto=format&fit=crop", stock: 11 },
  { id: "CA-CSE-002", title: "Halo Mesh Airflow ATX", description: "High-airflow mesh front, dust filters, tool-less drive trays.", price: 89, category: "Case", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&q=80&auto=format&fit=crop", stock: 28 },
  { id: "CA-CSE-003", title: "Monolith SFF Cube", description: "ITX cube with vertical GPU riser support and sandwich layout.", price: 149, category: "Case", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800&q=80&auto=format&fit=crop", stock: 9 },
  { id: "CA-CSE-004", title: "Aurora RGB Showcase", description: "Full-tower showcase with dual-chamber cable management.", price: 249, category: "Case", brand: "Aurora", imageUrl: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&q=80&auto=format&fit=crop", stock: 0 },

  /* —— Power Supply —— */
  { id: "CA-PSU-001", title: "Apex Volt 850W Gold", description: "Fully modular 80+ Gold, ATX 3.1 / PCIe 5.1 ready, quiet fan curve.", price: 139, category: "Power Supply", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80&auto=format&fit=crop", stock: 26 },
  { id: "CA-PSU-002", title: "Apex Volt 650W Bronze", description: "Semi-modular 80+ Bronze for mid-range gaming builds.", price: 79, category: "Power Supply", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80&auto=format&fit=crop", stock: 40 },
  { id: "CA-PSU-003", title: "Monolith Rail 1000W Platinum", description: "Premium modular PSU for high-end multi-GPU / creator rigs.", price: 229, category: "Power Supply", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80&auto=format&fit=crop", stock: 8 },

  /* —— Keyboard Switches —— */
  { id: "CA-KSW-001", title: "Vertex Linear Switch Pack 70", description: "Pre-lubed linear switches, POM stem, factory film — drop-in for hot-swap boards.", price: 32, category: "Keyboard Switches", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80&auto=format&fit=crop", stock: 64 },
  { id: "CA-KSW-002", title: "Arctic Tactile Thock Set 90", description: "Deep tactile switches with nylon housing for a muted thocky feel.", price: 39, category: "Keyboard Switches", brand: "Arctic", imageUrl: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80&auto=format&fit=crop", stock: 41 },
  { id: "CA-KSW-003", title: "Monolith Silent Linear 35", description: "Silent linear switches for office builds — dampened stem rails.", price: 28, category: "Keyboard Switches", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80&auto=format&fit=crop", stock: 55 },

  /* —— Mouse Switches —— */
  { id: "CA-MSW-001", title: "Vertex Optical Switch Pair", description: "Optical click switches for ultralight mice — near-instant actuation.", price: 12, category: "Mouse Switches", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80&auto=format&fit=crop", stock: 90 },
  { id: "CA-MSW-002", title: "Apex TTC Gold Encoder Kit", description: "Hot-swap mouse main-click switches + scroll encoder refresh kit.", price: 18, category: "Mouse Switches", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1615663245857-ac93bb7cde72?w=800&q=80&auto=format&fit=crop", stock: 47 },
  { id: "CA-MSW-003", title: "Halo Silent Click Pair", description: "Low-noise mechanical mouse switches for office and late-night play.", price: 14, category: "Mouse Switches", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1563297007-f6aa4c2e1a9a?w=800&q=80&auto=format&fit=crop", stock: 0 },

  /* —— Keycaps —— */
  { id: "CA-KEY-001", title: "Monolith PBT Doubleshot Set", description: "Cherry profile PBT set, doubleshot legends, 135 keys for most layouts.", price: 79, category: "Keycaps", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1511467687778-d6d7acbdf2d6?w=800&q=80&auto=format&fit=crop", stock: 33 },
  { id: "CA-KEY-002", title: "Arctic Cream MDA Kit", description: "MDA profile cream keycaps with complementary novelties and artisans blanks.", price: 95, category: "Keycaps", brand: "Arctic", imageUrl: "https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?w=800&q=80&auto=format&fit=crop", stock: 16 },
  { id: "CA-KEY-003", title: "Vertex Shine-Through RGB Set", description: "ABS shine-through set optimized for south-facing RGB boards.", price: 45, category: "Keycaps", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&q=80&auto=format&fit=crop", stock: 52 },

  /* —— Mouse Skates —— */
  { id: "CA-SKT-001", title: "Vertex PTFE Skate Set", description: "0.8mm pure PTFE dots and rings for popular competitive mice.", price: 11, category: "Mouse Skates", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80&auto=format&fit=crop", stock: 120 },
  { id: "CA-SKT-002", title: "Apex Glass Skate Dots", description: "UHMWPE / glass hybrid skates for fast control pad tracking.", price: 16, category: "Mouse Skates", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1605773527852-c546a8583260?w=800&q=80&auto=format&fit=crop", stock: 68 },
  { id: "CA-SKT-003", title: "Halo Tiger Ice V2 Kit", description: "Pre-cut tiger-style ice skates with alcohol wipe included.", price: 13, category: "Mouse Skates", brand: "Halo", imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80&auto=format&fit=crop", stock: 74 },

  /* —— Mouse Grip —— */
  { id: "CA-GRP-001", title: "Vertex Grip Tape Kit", description: "DIY cut grip tape sheets for claw / fingertip shapes.", price: 9, category: "Mouse Grip", brand: "Vertex", imageUrl: "https://images.unsplash.com/photo-1615663245857-ac93bb7cde72?w=800&q=80&auto=format&fit=crop", stock: 95 },
  { id: "CA-GRP-002", title: "Apex Pre-cut Side Grips", description: "Pre-cut rubber side grips for common esports shells.", price: 15, category: "Mouse Grip", brand: "Apex", imageUrl: "https://images.unsplash.com/photo-1563297007-f6aa4c2e1a9a?w=800&q=80&auto=format&fit=crop", stock: 58 },
  { id: "CA-GRP-003", title: "Monolith Soft-Touch Sleeve", description: "Removable soft-touch grip sleeve — washable, no residue.", price: 19, category: "Mouse Grip", brand: "Monolith", imageUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80&auto=format&fit=crop", stock: 27 },
];

/* Derived category list for filter pills — keeps DB as single source of truth.
   A canonical store taxonomy seeds the list so the category pickers in
   Admin (Add Product / edit item) always show the full set, even before
   any admin-added product exists. */
export const CANONICAL_CATEGORIES = Object.freeze([
  "CPU",
  "GPU",
  "Motherboard",
  "RAM",
  "Storage",
  "Cooling",
  "Case",
  "Power Supply",
  "Laptop",
  "PC",
  "Keyboard",
  "Mouse",
  "Monitor",
  "Keyboard Switches",
  "Mouse Switches",
  "Keycaps",
  "Mouse Skates",
  "Mouse Grip",
]);
export const DB_CATEGORIES = Object.freeze([
  "All",
  ...new Set([...CANONICAL_CATEGORIES, ...DB_PRODUCTS.map((p) => p.category)]),
]);

/* NEW key version — the old inventory ledger referenced the retired
   Home/Tech IDs, so admin edits were being lost on the new catalog. */
const _inventoryOverrides = (() => {
  try { return JSON.parse(localStorage.getItem("crouton_alpha_inventory_v2")) ?? {}; } catch (_) { return {}; }
})();
DB_PRODUCTS.forEach((p) => {
  const o = _inventoryOverrides[p.id];
  if (o) {
    if (typeof o.stock === "number") p.stock = o.stock;
    if (typeof o.price === "number") p.price = o.price;
    if (typeof o.imageUrl === "string" && o.imageUrl) p.imageUrl = o.imageUrl;
    if (typeof o.category === "string" && o.category) p.category = o.category;
  }
});
const _persistInventory = () => {
  const map = {};
  DB_PRODUCTS.forEach((p) => { map[p.id] = { stock: p.stock, price: p.price, imageUrl: p.imageUrl, category: p.category }; });
  try { localStorage.setItem("crouton_alpha_inventory_v2", JSON.stringify(map)); } catch (_) {}
};

const ADMIN_PRODUCTS_KEY = "crouton_alpha_products_added_v2";
const REMOVED_IDS_KEY    = "crouton_alpha_products_removed_v2";
function loadCustomProducts() {
  try { return JSON.parse(localStorage.getItem(ADMIN_PRODUCTS_KEY)) ?? []; } catch (_) { return []; }
}
function loadRemovedIds() {
  try { return new Set(JSON.parse(localStorage.getItem(REMOVED_IDS_KEY)) ?? []); } catch (_) { return new Set(); }
}
const removedSet = loadRemovedIds();
const customProducts = loadCustomProducts();
customProducts.forEach((p) => { if (p && p.id && !DB_PRODUCTS.some((x) => x.id === p.id)) DB_PRODUCTS.push(p); });
for (let i = DB_PRODUCTS.length - 1; i >= 0; i--) if (removedSet.has(DB_PRODUCTS[i].id)) DB_PRODUCTS.splice(i, 1);
DB_PRODUCTS.forEach((p) => { if (!p.brand) p.brand = 'ALKEN'; });

function persistCustom() {
  try { localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(customProducts)); } catch (_) {}
  try { localStorage.setItem(REMOVED_IDS_KEY, JSON.stringify([...removedSet])); } catch (_) {}
}

export const LOW_STOCK_THRESHOLD = 10;

export const ProductDB = {
  list: (category = "All") =>
    category === "All"
      ? [...DB_PRODUCTS]
      : DB_PRODUCTS.filter((p) => p.category === category),
  getById: (id) => DB_PRODUCTS.find((p) => p.id === id) ?? null,
  count: (category = "All") => ProductDB.list(category).length,
  categories: () => [...DB_CATEGORIES],
  brands: (category = "All") => {
    const pool = ProductDB.list(category);
    return [...new Set(pool.map((p) => p.brand).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b),
    );
  },
  brandCount: (brand, category = "All") =>
    ProductDB.list(category).filter((p) => p.brand === brand).length,
  /* Admin mutations */
  setStock(id, stock) {
    const p = ProductDB.getById(id); if (!p) return false;
    p.stock = Math.max(0, Math.floor(stock) || 0); _persistInventory(); return true;
  },
  setPrice(id, price) {
    const p = ProductDB.getById(id); if (!p) return false;
    p.price = Math.max(0, Number(price) || 0); _persistInventory(); return true;
  },
  setImage(id, imageUrl) {
    const p = ProductDB.getById(id); if (!p || !imageUrl) return false;
    p.imageUrl = String(imageUrl).trim(); _persistInventory(); return true;
  },
  setCategory(id, category) {
    const p = ProductDB.getById(id); if (!p || !category) return false;
    p.category = String(category).trim(); _persistInventory(); return true;
  },
  adjustStock(id, delta) {
    const p = ProductDB.getById(id); if (!p) return false;
    return ProductDB.setStock(id, p.stock + delta);
  },
  /* Admin product CRUD */
  addProduct({ title, description, price, category, brand, imageUrl, stock }) {
    const id = "CA-CUSTOM-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    const product = {
      id, title: String(title || "New Product").trim(),
      description: String(description || "").trim(),
      price: Math.max(0, Number(price) || 0),
      category: String(category || "Home").trim(),
      brand: String(brand || "ALKEN").trim(),
      imageUrl: String(imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop").trim(),
      stock: Math.max(0, Math.floor(stock) || 0),
    };
    DB_PRODUCTS.unshift(product);
    customProducts.unshift(product);
    persistCustom(); _persistInventory();
    return product;
  },
  removeProduct(id) {
    const idx = DB_PRODUCTS.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    DB_PRODUCTS.splice(idx, 1);
    const cidx = customProducts.findIndex((p) => p.id === id);
    if (cidx !== -1) customProducts.splice(cidx, 1);
    else removedSet.add(id);           // built-in product → remember the deletion
    persistCustom(); _persistInventory();
    return true;
  },
  isCustom: (id) => customProducts.some((p) => p.id === id),
  /* Low-stock alerts */
  lowStock: (threshold = LOW_STOCK_THRESHOLD) => DB_PRODUCTS.filter((p) => p.stock <= threshold),
  lowStockCount: (threshold = LOW_STOCK_THRESHOLD) => ProductDB.lowStock(threshold).length,
};

try { globalThis.__PRODUCT_DB__ = ProductDB; } catch (_) {}
