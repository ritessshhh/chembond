// All ChemBond copy and data. Facts come from the previous ChemBond website.
// Each block notes which template window it fills.

export const PALETTES = {
  fog: {
    bg: "#f7f7f5",
    night: "#0c0d0d",
    accent: "#e4572e",
    agent: "#2a6ee0",
    ridges: ["#c9d3dc", "#e7d9cc", "#a9b8b4", "#86998f", "#5f776c", "#3c5148"],
  },
  ember: {
    bg: "#f8f5f0",
    night: "#100d0b",
    accent: "#d9480f",
    agent: "#0f7c6e",
    ridges: ["#f2c8a0", "#f6e2c8", "#d59b86", "#b9767a", "#8a5868", "#4f3646"],
  },
};

export const COMPANY = {
  brand: "ChemBond",
  legalName: "ChemBond Engineering Services",
  phone: "+91 98102 75955",
  phoneHref: "tel:+919810275955",
  email: "chembond@gmail.com",
  address: "B-57, LGF Soami Nagar, New Delhi 110017",
  contactPerson: "Koyel A Mathur",
  dealers: ["AquaTech (Company), USA", "Wex Technologies, India"],
};

export const IMAGES = {
  hero: "/images/hero-water-treatment.webp",
  canvas: "/images/canvas.jpg",
  call: "/images/call.jpg",
  cta: "/images/cta.jpg",
};

export const NAV = [
  { label: "Services", href: "#services" },
  { label: "How we work", href: "#product" },
  { label: "Industries", href: "#industries" },
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
];

export const HERO = {
  announcement: {
    label: "Authorised dealer for AquaTech & Wex Technologies Pvt. Ltd.",
    href: "#about",
  },
  title: `Every work,
put back to drop.`,
  subtitle:
    "Water treatment chemicals and engineering for Indian industry: cooling towers, boilers, RO membranes and effluent, from pretreatment through to zero liquid discharge.",
  primaryAction: { label: "Get a quote" },
  // Template "1,284 calls live" ticker → a fixed, true figure (no fake live count)
  liveStat: { value: "20+", label: "major projects" },
};

// Template scenarios (alert → agent reply → caller voice)
// → what the plant reports → what ChemBond does → the plant's reaction
export const SCENARIOS = [
  {
    label: "Summer peak",
    alert: "Cooling towers are running flat out and the fill is crusting white.",
    reply:
      "We're testing your circulating water today, then dosing a scale and corrosion inhibitor with a biodispersant to clean the fill.",
    replyLink: { label: "See how we build a program", href: "#product" },
    voice: "So no acid descaling shutdown this month?",
  },
  {
    label: "Monsoon intake",
    alert: "Raw water turbidity jumped after the rains. The filters choke twice a shift.",
    reply:
      "We're retuning your coagulant and flocculant doses to the new raw water, so solids settle out before they reach the boilers.",
    replyLink: { label: "Pretreatment services", href: "#services" },
    voice: "And the RO stops fouling too?",
  },
  {
    label: "Effluent audit",
    alert: "The pollution board inspects the ETP next week and the effluent is still coloured.",
    reply:
      "We're adding colour-removal polymers to your ETP now, and mapping a route to zero liquid discharge.",
    replyLink: { label: "Talk to an engineer", href: "#talk" },
    voice: "Zero discharge? Every litre recycled?",
  },
];

// Template customer logos → real client sites, set as plain type (no invented logo marks)
export const LOGOS_LABEL =
  "Programs and pipelines running at airports, defence stations and plants across North India";
export const LOGOS = [
  { name: "Tata Motors", style: "heavy", color: "#2b2422" },
  { name: "Hindalco Industries", style: "serif", color: "#7a2e1d" },
  { name: "IGI Airport T3", style: "round", color: "#0f5f6e" },
  { name: "Ashok Leyland", style: "heavy", color: "#5b3a4c" },
  { name: "Larsen & Toubro", style: "serif", color: "#2f4a3a" },
  { name: "Grasim", style: "round", color: "#b4471f" },
  { name: "Hindan Air Force Station", style: "serif", color: "#3c3f58" },
  { name: "UFlex", style: "heavy", color: "#0f7c6e" },
  { name: "Moser Baer", style: "round", color: "#5b3a8c" },
  { name: "Tenneco", style: "heavy", color: "#7a2e1d" },
  { name: "Chandigarh Municipal Corp.", style: "round", color: "#2b2422" },
];

// Template "Agent Canvas" (create agent → policies → simulate → deploy)
// → the equipment ChemBond builds, as turning isometric models made from site photos
export const PROGRAM = {
  kicker: "What we build",
  heading: `Built for India's most
demanding plants`,
  title: "From our sites",
  text: "Equipment from real ChemBond installations, modelled part by part.",
  steps: [
    {
      title: "Ultrafiltration",
      text: "Pretreatment that strips suspended solids and turbidity before water reaches RO, boilers or cooling towers: twin UF modules, a PVC manifold, dosing pumps and a control panel on one skid.",
      model: {
        name: "uf",
        title: "Ultrafiltration skid",
        label: "Fig 1: an ultrafiltration skid with twin UF modules in a square-tube frame, a PVC manifold with a ball valve and pressure gauge, a control enclosure and two dosing pumps.",
      },
    },
    {
      title: "Reverse osmosis",
      text: "RO membrane skids with FDA-approved antiscalants and cleaners that work with all major membrane brands, a high-pressure pump and flow metering, commissioned by our engineers.",
      model: {
        name: "ro",
        title: "RO membrane skid",
        label: "Fig 2: a reverse osmosis skid with horizontal membrane pressure vessels, a vertical multistage high-pressure pump, a cartridge filter, a flow meter and an antiscalant dosing tank.",
      },
    },
    {
      title: "Pumping & dosing",
      text: "Pump houses with strainers, valves and headers, dosing pumps and controllers supplied, installed and calibrated, then run day to day by our O&M crews.",
      model: {
        name: "pumps",
        title: "Pump house",
        label: "Fig 3: a pump house with three centrifugal pump sets on plinths, suction strainers, check and gate valves, pressure gauges and common suction and discharge headers.",
      },
    },
    {
      title: "HDPE pipelines",
      text: "Excavation, laying, electrofusion jointing and pressure testing of HDPE, MDPE, PVC and UPVC lines, including 97 km of pipeline for Chandigarh.",
      model: {
        name: "hdpe",
        title: "HDPE pipeline",
        label: "Fig 4: a cut-away trench with an HDPE water main on sand bedding, an electrofusion coupler with terminal pins, a branch tee to a valve and a surface box.",
      },
    },
  ],
};

// Template call player (refill call, memory, sentiment)
// → a night-shift support call; memory becomes the site file, sentiment becomes drum TDS
export const CALL = {
  kicker: "Listen in",
  title: `Quick response,
even on the night shift.`,
  text: "An example call to our support line, start to finish. The engineer already knows the plant, reads the log, and clears the alarm without a shutdown.",
  data: {
    caller: "Vikram Rao",
    topic: "Boiler house · night shift",
    memoryTitle: "Site file",
    moodTitle: "Boiler 2 drum TDS",
    // mood (-1…1) → a live reading and status, so the graph tracks the boiler, not feelings
    reading: { base: 3300, span: 900, unit: "ppm" },
    moodLabels: ["Alarm", "High", "Falling", "Normal"],
    memory: ["On ChemBond program since 2019", "Boiler 2 · 10 TPH fire-tube"],
    outcome: "Alarm cleared on the call · no shutdown · visit booked",
    lines: [
      {
        who: "caller",
        mood: -0.65,
        text: "Hi, it's Vikram from the boiler house. The conductivity alarm on boiler two has been going off for an hour.",
      },
      {
        who: "agent",
        mood: -0.5,
        memory: "Drum TDS rising since 6 p.m.",
        text: "Evening, Vikram. I have boiler two's log open. Drum TDS has been climbing since the six o'clock shift change.",
      },
      {
        who: "caller",
        mood: -0.45,
        text: "We haven't touched the dosing. What changed?",
      },
      {
        who: "agent",
        mood: -0.1,
        memory: "Auto blowdown left on manual",
        text: "The auto blowdown was left on manual at shift change. Switch it back to auto and give it a ten-second bottom blowdown.",
      },
      {
        who: "caller",
        mood: 0.35,
        text: "Done. The reading's dropping already.",
      },
      {
        who: "agent",
        mood: 0.65,
        memory: "Site visit booked · Thursday",
        text: "Good. I'll check the oxygen scavenger dose on Thursday's visit and send you the log by morning.",
      },
      {
        who: "caller",
        mood: 0.85,
        text: "Thanks. That would have been a long night.",
      },
    ],
  },
};

export const SERVICES = {
  kicker: "What we do",
  title: `Everything your water program
needs, under one roof`,
  text: "From a single chemical supply to full plant operation and maintenance, we support every stage of industrial water treatment.",
  items: [
    {
      icon: "build",
      title: "Plant installation",
      text: "Design, supply and installation of complete plants, from raw water intake to treated water distribution.",
      points: ["WTP, STP and ETP plants", "System design and engineering", "Supply and commissioning", "Performance audits"],
    },
    {
      icon: "tower",
      title: "Cooling tower programs",
      text: "Stops corrosion, scaling and microbial growth that cost output, cause downtime and wear out equipment.",
      points: ["Scale and corrosion inhibitors", "Microbial and Legionella control", "Biodispersants and biocides", "Foam, mud and deposit control"],
    },
    {
      icon: "flame",
      title: "Boiler water & fireside",
      text: "Protects the whole boiler system from tube corrosion, scaling, thermal shock and lost performance.",
      points: ["Scale and corrosion inhibitors", "Oxygen scavengers", "pH conditioning", "Fireside and condensate treatment"],
    },
    {
      icon: "drop",
      title: "Membrane & RO treatment",
      text: "Cleaning and protection for RO, UF, NF and MF membranes. Our RO chemicals are FDA-approved and work with all major brands.",
      points: ["Acid and alkali cleaners", "Antiscalants and antifoulants", "RO disinfection biocides", "Commissioning support"],
    },
    {
      icon: "cycle",
      title: "ZLD & effluent treatment",
      text: "Zero liquid discharge systems that recycle all wastewater, plus effluent chemicals for full compliance.",
      points: ["Concentrators, crystallizers, evaporators", "Flocculants and coagulants", "Oil–water separation", "Colour removal"],
    },
    {
      icon: "wrench",
      title: "Plant O&M",
      text: "Day-to-day operation and maintenance of water, sewage and effluent treatment plants.",
      points: ["Daily plant operation", "Preventive maintenance", "Dosing optimisation", "On-site support"],
    },
    {
      icon: "box",
      title: "Spare parts",
      text: "Genuine spares and consumables, specified by our engineers so they fit first time.",
      points: ["WTP, STP and ETP spares", "Cooling and boiler spares", "Dosing pumps and controllers", "Filters and cartridges"],
    },
    {
      icon: "pipe",
      title: "HDPE, MDPE, PVC & UPVC piping",
      text: "Excavation, laying, electrofusion jointing and pressure testing, including work for George Fischer Piping Systems.",
      points: ["Corrosion and chemical resistant", "Doesn't support bacterial growth", "Handles ground movement", "Outlasts concrete and metal"],
    },
  ],
};

// Template stats (one counts down like a clock)
export const STATS = {
  kicker: "Zero liquid discharge",
  title: "Every drop, accounted for.",
  items: [
    {
      value: 0,
      from: 100,
      suffix: "%",
      label: "Liquid discharge left with a ZLD program",
      note: "Before ZLD: 100% to drain",
    },
    { value: 20, suffix: "+", label: "Major industrial and infrastructure projects" },
    { value: 97, suffix: " km", label: "Pipeline laid for Chandigarh Municipal Corp." },
    { value: 12, suffix: "+", label: "Treatment and chemical categories under one roof" },
  ],
};

// Template testimonials → industries we serve (same rotating layout, real content)
export const INDUSTRIES = {
  kicker: "Industries we serve",
  items: [
    {
      title: "Automotive",
      icon: "gauge",
      text: "Cooling tower and process water treatment for paint shops, engine testing and press shops.",
      meta: "Tata Motors, Ashok Leyland, Tenneco",
    },
    {
      title: "Textiles & chemicals",
      icon: "flask",
      text: "Effluent treatment and colour removal for dye effluents, with boiler programs for process steam.",
      meta: "Grasim, Aditya Birla Group",
    },
    {
      title: "Infrastructure & municipal",
      icon: "pipe",
      text: "HDPE piping and water supply for airports, air force stations, housing and municipal projects.",
      meta: "IGI Airport T3, Hindan AFS, Chandigarh MC",
    },
    {
      title: "Electronics & manufacturing",
      icon: "bolt",
      text: "High-purity water and cooling water programs for electronics and film manufacturing.",
      meta: "UFlex, Moser Baer, Ray Ban",
    },
    {
      title: "Metals & heavy industry",
      icon: "flame",
      text: "Large-scale water treatment for smelting, metals processing and heavy manufacturing.",
      meta: "Hindalco Industries, Renukoot",
    },
    {
      title: "Sugar & food processing",
      icon: "box",
      text: "Sugar process chemicals and boiler water programs for sugar mills and food plants.",
      meta: "Process and boiler chemistry",
    },
  ],
};

export const PROJECTS = {
  kicker: "Our work",
  title: `Plants and industries
that rely on us`,
  text: "Water treatment programs and pipelines for critical sites across North India.",
  items: [
    { name: "Indira Gandhi Int'l Airport T3", place: "New Delhi", locationIds: ["delhi"] },
    { name: "Hindan Air Force Station", place: "Ghaziabad", locationIds: ["ghaziabad"] },
    { name: "Tata Motors", place: "Pantnagar", locationIds: ["pantnagar"] },
    { name: "Ashok Leyland", place: "Pantnagar", locationIds: ["pantnagar"] },
    { name: "Hindalco Industries", place: "Renukoot", locationIds: ["renukoot"] },
    { name: "Grasim, Aditya Birla Group", place: "Bhiwani Textiles", locationIds: ["bhiwani"] },
    { name: "Larsen & Toubro", place: "DLF Mall of India, Noida", locationIds: ["noida"] },
    { name: "Chandigarh Municipal Corporation", place: "97 km pipeline", locationIds: ["chandigarh"] },
    { name: "UFlex", place: "Noida", locationIds: ["noida"] },
    { name: "Moser Baer", place: "Noida & Greater Noida", locationIds: ["noida", "greater-noida"] },
    { name: "Tenneco Automotive India", place: "Bawal, Haryana", locationIds: ["bawal"] },
    { name: "Jaypee Sports City F1", place: "Greater Noida", locationIds: ["greater-noida"] },
  ],
};

export const ABOUT = {
  kicker: "About us",
  title: `Engineering for India's
water-intensive industries`,
  paragraphs: [
    "ChemBond Engineering Services is a New Delhi firm working across the whole water cycle, from intake to effluent to wastewater. We help plants reduce, reuse and recycle up to all of their wastewater while protecting the equipment it runs through.",
    "Every solution weighs the chemical, mechanical and operational sides together, because that is where total operating cost is decided. We work circular: wastewater is something to recover value from, not something to get rid of.",
  ],
  pillars: [
    { title: "One supplier", text: "All chemicals and equipment for your treatment needs, from one accountable team." },
    { title: "Swift response", text: "The right application and a fast response whenever your system changes." },
    { title: "O&M services", text: "Operation and maintenance of WTP, STP and ETP plants across India." },
  ],
};

export const CTA = {
  kicker: "Talk to us",
  title: `Your operation is unique.
So is its water.`,
  text: "Speak with one of our water treatment engineers about your specific challenge.",
  action: "Get a quote",
  assurances: ["Authorised AquaTech dealer", "FDA-approved RO chemicals", "WTP, STP & ETP O&M"],
};

export const INTERESTS = ["Cooling", "Boiler", "Effluent", "RO", "ZLD", "Piping", "O&M", "Other"];

export const FOOTER = {
  tagline:
    "End-to-end water treatment chemicals and engineering for India's industrial plants, from pretreatment through to zero liquid discharge.",
  status: "Serving Delhi NCR and plants across India",
  columns: [
    {
      title: "Services",
      links: [
        { label: "Cooling water", href: "#services" },
        { label: "Boiler water", href: "#services" },
        { label: "Effluent & ZLD", href: "#services" },
        { label: "Membrane & RO", href: "#services" },
        { label: "HDPE piping", href: "#services" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About us", href: "#about" },
        { label: "How we work", href: "#product" },
        { label: "Industries", href: "#industries" },
        { label: "Projects", href: "#projects" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: "Press to call", href: COMPANY.phoneHref },
        { label: "chembond@gmail.com", href: "mailto:chembond@gmail.com" },
        { label: "B-57, LGF Soami Nagar, New Delhi 110017" },
        { label: "Koyel A Mathur" },
      ],
    },
  ],
};
