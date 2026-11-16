/* ============================================================
   ALKEN TECH SERVICES — REPAIR DATABASE
   All repair catalogue data the front-end reads from here.
   Prices are NEVER hardcoded in HTML — if a price isn't in
   this DB, the UI says "Price unavailable — Request a Quote".
   ============================================================ */

export const REPAIR_DB = (() => {
  const KEY = "alken_repair_catalog_v1";

  /* ---------- Canonical device categories (iFixit-style order) ---------- */
  const CATEGORIES = [
    { id: "keyboard",    name: "Keyboard",    imageUrl: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&q=80&auto=format&fit=crop" },
    { id: "mouse",       name: "Mouse",       imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80&auto=format&fit=crop" },
    { id: "headset",     name: "Headset",     imageUrl: "https://images.unsplash.com/photo-1599669454699-248893623440?w=600&q=80&auto=format&fit=crop" },
    { id: "laptop",      name: "Laptop",      imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80&auto=format&fit=crop" },
    { id: "monitor",     name: "Monitor",     imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80&auto=format&fit=crop" },
    { id: "mac",         name: "Mac",         imageUrl: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&q=80&auto=format&fit=crop" },
    { id: "macbook",     name: "MacBook",     imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80&auto=format&fit=crop" },
    { id: "desktop-pc",  name: "Desktop PC",  imageUrl: "https://images.unsplash.com/photo-1587302912306-cf1ed9c33146?w=600&q=80&auto=format&fit=crop" },
    { id: "pc-parts",    name: "PC Components", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80&auto=format&fit=crop" },
  ];

  /* ---------- Supported brands per category (types for peripherals) ---------- */
  const BRANDS = {
    keyboard:  ["Mechanical — All Brands", "Logitech", "Razer", "Corsair", "SteelSeries", "Keychron", "Other"],
    mouse:     ["Gaming Mouse", "Productivity Ergonomic Mouse", "Logitech", "Razer", "Other"],
    headset:   ["Gaming Headset", "Gaming Controller", "Gaming Microphone", "Gaming Accessories", "Other"],
    laptop:    ["ASUS", "Acer", "Lenovo", "HP", "Dell", "MSI", "Other"],
    monitor:   ["Gaming Monitor", "IPS Monitor", "OLED Monitor", "Professional Monitor", "Other"],
    mac:       ["iMac", "Mac mini", "Mac Studio", "Other"],
    macbook:   ["MacBook Air", "MacBook Pro", "MacBook (Intel)", "MacBook (Apple Silicon)", "Other"],
    "desktop-pc": ["Custom-built PCs", "Prebuilt Desktops", "Gaming PCs", "Workstation PCs", "Other"],
    "pc-parts": ["Graphics Card (GPU)", "Motherboard", "Processor (CPU)", "RAM", "SSD / HDD", "Power Supply (PSU)", "CPU Cooler", "Liquid Cooling", "PC Case", "Fans", "Other PC components"],
  };

  /* ---------- Models per category × brand (examples; "Other / Not Listed" always available) ---------- */
  const MODELS = {
    macbook: {
      "MacBook Air":     ["M1", "M2", "M3", "Retina (Intel)"],
      "MacBook Pro":     ["M1 Pro", "M1 Max", "M2 Pro", "M2 Max", "M3 Pro", "M3 Max", "Retina (Intel)"],
      "MacBook (Apple Silicon)": ["M1", "M2", "M3", "M4"],
      "MacBook (Intel)": ["2019", "2020", "2017–2019"],
    },
    laptop: {
      ASUS:   ["ROG Series", "ZenBook Series", "VivoBook Series"],
      Acer:   ["Predator Series", "Aspire Series", "Nitro Series"],
      Lenovo: ["Legion Series", "IdeaPad Series", "ThinkPad Series", "Yoga Series"],
      HP:     ["OMEN Series", "Pavilion Series", "Spectre Series", "ProBook Series"],
      Dell:   ["XPS Series", "Inspiron Series", "G Series", "Latitude Series"],
      MSI:    ["Stealth Series", "Katana Series", "Prestige Series"],
    },
    keyboard: {
      Logitech: ["MX Keys", "K380", "G Pro X", "G915"], Razer: ["BlackWidow V4", "Huntsman V3", "Cynosa V2"],
      "Mechanical — All Brands": ["Full-size", "TKL", "65% / 75%", "60%"],
    },
    mouse: {
      Logitech: ["MX Master 3S", "G502 HERO", "G Pro X", "M720"],
      Razer: ["DeathAdder V3", "Basilisk V3", "Viper V2"],
      "Gaming Mouse": ["Wired", "Wireless"], "Productivity Ergonomic Mouse": ["MX Vertical", "Ergo M575"],
    },
    headset: {
      "Gaming Headset": ["Wired", "Wireless", "USB"], "Gaming Controller": ["Xbox", "PlayStation DualSense", "Pro Controller"],
      "Gaming Microphone": ["Condenser", "USB", "XLR"],
    },
    "desktop-pc": {
      "Custom-built PCs": ["Intel Build", "AMD Build"], "Gaming PCs": ["Entry", "Mid-range", "High-end"],
      "Prebuilt Desktops": ["HP", "Dell", "Lenovo"], "Workstation PCs": ["Precision Workstation"],
    },
    "pc-parts": {
      "Graphics Card (GPU)": ["RTX 40 Series", "RTX 30 Series", "RX 7000 Series", "RX 6000 Series"],
      Motherboard: ["Z790", "B760", "B650", "X670"], "Processor (CPU)": ["Intel i3/i5/i7/i9", "AMD Ryzen 3/5/7/9"],
      RAM: ["DDR4", "DDR5"], "SSD / HDD": ["NVMe Gen3", "NVMe Gen4", "SATA SSD", "HDD"], "Power Supply (PSU)": ["550W", "750W", "850W", "1000W+"],
      "CPU Cooler": ["Air Cooler", "AIO 240mm", "AIO 360mm"], "Liquid Cooling": ["AIO", "Custom Loop"],
      "PC Case": ["Mid Tower", "Full Tower", "Mini-ITX"], Fans: ["120mm", "140mm", "ARGB"],
    },
  };

  /* ---------- Issues per category ---------- */
  const ISSUES = {
    keyboard:  ["Double typing", "Keys not working", "Switch problems", "Switch replacement", "PCB issues", "Connection issues", "RGB / backlight problems", "Physical damage", "Other", "Not sure what's wrong"],
    mouse:     ["Double clicking", "Scroll wheel issues", "Sensor problems", "Connection problems", "Switch replacement", "Battery problems", "Physical damage", "Other", "Not sure what's wrong"],
    headset:   ["Audio problems", "Microphone problems", "Connection problems", "Button problems", "Battery problems", "Charging problems", "Other hardware issues", "Other", "Not sure what's wrong"],
    laptop:    ["Display problems", "Battery problems", "Charging issues", "Keyboard problems", "Motherboard issues", "Overheating", "Storage problems", "Liquid damage", "Performance issues", "Software / OS problems", "Other", "Not sure what's wrong"],
    monitor:   ["No display", "Flickering", "Dead pixels", "Backlight problems", "Power problems", "DisplayPort / HDMI issues", "Physical damage", "Other", "Not sure what's wrong"],
    mac:       ["Power problems", "Display problems", "Performance issues", "Motherboard problems", "Storage issues", "Software problems", "Other", "Not sure what's wrong"],
    macbook:   ["Display replacement", "Battery replacement", "Keyboard problems", "Charging issues", "Trackpad problems", "Motherboard issues", "Liquid damage", "Overheating", "Performance issues", "Other", "Not sure what's wrong"],
    "desktop-pc": ["PC not turning on", "No display", "Random shutdowns", "Overheating", "Boot problems", "Performance issues", "Hardware installation", "Hardware upgrades", "Software problems", "Other", "Not sure what's wrong"],
    "pc-parts": ["Component not working", "Overheating", "No display", "Power problems", "Connection problems", "Hardware installation", "Hardware upgrade", "Other", "Not sure what's wrong"],
  };

  /* ---------- Repair price catalogue (BDT ৳) ----------
     All prices originate here. Missing entry → "Price unavailable — Request a Quote".
     types: "fixed" | "from" (starting-from) | "est" (estimated) | "inspect" (inspection required) */
  const SERVICES = [
    /* ==================== KEYBOARD ==================== */
    { category: "keyboard",  issue: "Double typing",           service: "Switch cleaning & re-lubrication", type: "est", price: 950,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "Keys not working",        service: "Key mechanism repair / replacement", type: "est", price: 850,   turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "Switch problems",         service: "Switch diagnosis & replacement", type: "est", price: 1200,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "Switch replacement",      service: "Mechanical switch replacement (per switch)", type: "from", price: 450,  turnaround: "1 day", warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "PCB issues",              service: "PCB repair / replacement", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "keyboard",  issue: "Connection issues",       service: "USB / wireless receiver repair", type: "est", price: 650,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "RGB / backlight problems", service: "LED / backlight repair", type: "est", price: 1100,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "keyboard",  issue: "Physical damage",         service: "Case / frame repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "keyboard",  issue: "Other",                   service: "Custom keyboard repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "keyboard",  issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== MOUSE ==================== */
    { category: "mouse",     issue: "Double clicking",         service: "Mouse switch replacement", type: "fixed",  price: 850,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Scroll wheel issues",     service: "Scroll wheel encoder repair", type: "fixed",  price: 1200,  turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Sensor problems",         service: "Sensor cleaning / replacement", type: "est", price: 950,   turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Connection problems",     service: "Wireless dongle / cable repair", type: "est", price: 650,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Switch replacement",      service: "Click switch replacement", type: "est", price: 750,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Battery problems",        service: "Battery replacement / charging port repair", type: "est", price: 800,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "mouse",     issue: "Physical damage",         service: "Shell / frame repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mouse",     issue: "Other",                   service: "Custom mouse repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mouse",     issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== HEADSET ==================== */
    { category: "headset",   issue: "Audio problems",          service: "Driver / speaker replacement", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "headset",   issue: "Microphone problems",     service: "Microphone boom / capsule repair", type: "est", price: 950,   turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "headset",   issue: "Connection problems",     service: "Cable / wireless dongle repair", type: "est", price: 750,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "headset",   issue: "Button problems",         service: "Control button / PCB repair", type: "est", price: 850,   turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "headset",   issue: "Battery problems",        service: "Battery replacement", type: "est", price: 1200,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "headset",   issue: "Charging problems",       service: "Charging port / circuit repair", type: "est", price: 950,   turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "headset",   issue: "Other hardware issues",   service: "Headset hardware repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "headset",   issue: "Other",                   service: "Custom headset repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "headset",   issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== LAPTOP ==================== */
    { category: "laptop",    issue: "Display problems",        service: "Laptop display replacement", type: "fixed",  price: 6500,  turnaround: "1–3 days",  warranty: "6-month parts warranty" },
    { category: "laptop",    issue: "Battery problems",        service: "Laptop battery replacement", type: "fixed",  price: 4200,  turnaround: "1 day",       warranty: "6-month parts warranty" },
    { category: "laptop",    issue: "Charging issues",         service: "Charging port / DC jack replacement", type: "fixed", price: 2800,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "laptop",    issue: "Keyboard problems",       service: "Keyboard replacement / key repair", type: "est", price: 2500,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "laptop",    issue: "Motherboard issues",      service: "Laptop motherboard repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "laptop",    issue: "Overheating",             service: "Laptop deep cleaning + thermal paste", type: "fixed", price: 1800, turnaround: "Same day", warranty: "90-day service warranty" },
    { category: "laptop",    issue: "Storage problems",        service: "SSD / HDD replacement & data recovery", type: "est", price: 3500,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "laptop",    issue: "Liquid damage",           service: "Liquid damage cleaning & component repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "laptop",    issue: "Performance issues",      service: "System optimization & hardware upgrade", type: "est", price: 2200,  turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "laptop",    issue: "Software / OS problems",  service: "OS reinstall / driver fix", type: "fixed", price: 1200,  turnaround: "Same day", warranty: "30-day service warranty" },
    { category: "laptop",    issue: "Other",                   service: "Custom laptop repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "laptop",    issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== MONITOR ==================== */
    { category: "monitor",   issue: "No display",              service: "Monitor no-display diagnosis", type: "est",    price: 1500,  turnaround: "2 days",      warranty: "90-day service warranty" },
    { category: "monitor",   issue: "Flickering",              service: "Backlight / inverter repair", type: "est", price: 2200,  turnaround: "2–3 days",  warranty: "90-day service warranty" },
    { category: "monitor",   issue: "Dead pixels",             service: "Panel assessment / replacement", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "monitor",   issue: "Backlight problems",      service: "Monitor backlight repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "monitor",   issue: "Power problems",          service: "Power board / PSU repair", type: "est", price: 1800,  turnaround: "2–3 days",  warranty: "90-day service warranty" },
    { category: "monitor",   issue: "DisplayPort / HDMI issues", service: "Port replacement / signal repair", type: "est", price: 1600,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "monitor",   issue: "Physical damage",         service: "Panel / housing repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "monitor",   issue: "Other",                   service: "Custom monitor repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "monitor",   issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== MAC ==================== */
    { category: "mac",       issue: "Power problems",          service: "Mac power supply / logic board repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mac",       issue: "Display problems",        service: "iMac / Mac display replacement", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mac",       issue: "Performance issues",      service: "Mac optimization & upgrade", type: "est", price: 3500,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "mac",       issue: "Motherboard problems",    service: "Logic board repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mac",       issue: "Storage issues",          service: "SSD / Fusion Drive replacement", type: "est", price: 5500,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "mac",       issue: "Software problems",       service: "macOS reinstall / troubleshooting", type: "fixed", price: 1500,  turnaround: "Same day", warranty: "30-day service warranty" },
    { category: "mac",       issue: "Other",                   service: "Custom Mac repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "mac",       issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== MACBOOK ==================== */
    { category: "macbook",   issue: "Display replacement",     service: "MacBook display replacement", type: "fixed",  price: 18500, turnaround: "2–4 days",  warranty: "3-month parts warranty" },
    { category: "macbook",   issue: "Battery replacement",     service: "MacBook battery replacement", type: "fixed",  price: 7500,  turnaround: "1–2 days",  warranty: "6-month battery warranty" },
    { category: "macbook",   issue: "Keyboard problems",       service: "Keyboard / top case replacement", type: "fixed", price: 12500, turnaround: "2–3 days",  warranty: "6-month parts warranty" },
    { category: "macbook",   issue: "Charging issues",         service: "MagSafe / USB-C port repair", type: "fixed", price: 4500,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "macbook",   issue: "Trackpad problems",       service: "Trackpad / flex cable replacement", type: "fixed", price: 5500,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "macbook",   issue: "Motherboard issues",      service: "Logic board repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "macbook",   issue: "Liquid damage",           service: "Liquid damage cleaning & repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "macbook",   issue: "Overheating",             service: "Fan replacement & thermal management", type: "est", price: 3800,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "macbook",   issue: "Performance issues",      service: "SSD upgrade & optimization", type: "est", price: 4500,  turnaround: "1–2 days",  warranty: "6-month parts warranty" },
    { category: "macbook",   issue: "Other",                   service: "Custom MacBook repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "macbook",   issue: "Not sure what's wrong",   service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== DESKTOP PC ==================== */
    { category: "desktop-pc", issue: "PC not turning on",      service: "PSU / motherboard diagnosis & repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "desktop-pc", issue: "No display",             service: "GPU / RAM / motherboard troubleshooting", type: "est", price: 2000,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Random shutdowns",       service: "PSU / thermal / motherboard repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "desktop-pc", issue: "Overheating",            service: "Deep cleaning + thermal paste + fan check", type: "fixed", price: 1500, turnaround: "Same day", warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Boot problems",          service: "Boot drive / OS repair", type: "est", price: 1800,  turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Performance issues",     service: "System optimization & hardware audit", type: "est", price: 2200,  turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Hardware installation",  service: "Component installation (per component)", type: "fixed", price: 600, turnaround: "Same day", warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Hardware upgrades",      service: "CPU / GPU / RAM / storage upgrade service", type: "from", price: 800,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "desktop-pc", issue: "Software problems",      service: "Windows reinstall / driver fix", type: "fixed", price: 1200,  turnaround: "Same day", warranty: "30-day service warranty" },
    { category: "desktop-pc", issue: "Other",                  service: "Custom desktop repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "desktop-pc", issue: "Not sure what's wrong",  service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },

    /* ==================== PC PARTS ==================== */
    { category: "pc-parts",  issue: "Component not working",  service: "Component diagnosis & repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "pc-parts",  issue: "Overheating",            service: "Cooling solution repair / replacement", type: "est", price: 1200,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "pc-parts",  issue: "No display",             service: "GPU / display output troubleshooting", type: "est", price: 1800,  turnaround: "1–2 days",  warranty: "90-day service warranty" },
    { category: "pc-parts",  issue: "Power problems",         service: "PSU / power circuit repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "pc-parts",  issue: "Connection problems",    service: "Cable / port / slot repair", type: "est", price: 800,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "pc-parts",  issue: "Hardware installation",  service: "Hardware installation (per component)", type: "fixed", price: 600, turnaround: "Same day", warranty: "90-day service warranty" },
    { category: "pc-parts",  issue: "Hardware upgrade",       service: "Hardware upgrade service", type: "from", price: 800,   turnaround: "1 day",       warranty: "90-day service warranty" },
    { category: "pc-parts",  issue: "Other",                  service: "Custom component repair", type: "inspect", price: null, turnaround: "—", warranty: "—" },
    { category: "pc-parts",  issue: "Not sure what's wrong",  service: "Diagnostic inspection", type: "inspect", price: null, turnaround: "—", warranty: "—" },
  ];

  /* ---------- Merge admin edits persisted to localStorage ---------- */
  function loadOverrides() {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch (_) { return {}; }
  }
  const _overrides = loadOverrides();

  const adminServices = _overrides.services;
  const serviceList = Array.isArray(adminServices) && adminServices.length ? adminServices : SERVICES;

  const api = {
    categories: () => [...CATEGORIES],
    brands: (catId) => [...(BRANDS[catId] || [])],
    models: (catId, brand) => {
      const b = MODELS[catId];
      if (!b) return [];
      return [...(b[brand] || [])];
    },
    issues: (catId) => [...(ISSUES[catId] || [])],
    serviceFor: (catId, issue) =>
      serviceList.find((s) => s.category === catId && s.issue === issue) || null,
    isAdminOverride: () => Boolean(Array.isArray(adminServices) && adminServices.length),
    /* Admin writes */
    saveServices(services) {
      try { localStorage.setItem(KEY, JSON.stringify({ services })); } catch (_) {}
    },
    listRaw: () => [...serviceList],
  };
  return api;
})();
