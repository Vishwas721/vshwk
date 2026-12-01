/**
 * Single source of truth for every project shown on the site:
 * sidebar works list, home project sections, contact index and the
 * /projects/[slug] case-study pages.
 *
 * Every figure in `numbers` is stated in (or counted from) the project's own
 * repository — no marketing estimates.
 */

export type MotifKind =
  | "summaid"
  | "krama"
  | "privex"
  | "nagarikone"
  | "glacies"
  | "panenka"
  | "preuve"
  | "sisu"
  | "prism"
  | "freelancehub"
  | "artisanai"
  | "honesta";

export interface ProjectTheme {
  /** Page background */
  bg: string;
  /** Slightly raised surface (cards, panels) */
  surface: string;
  /** Primary text */
  ink: string;
  /** Secondary text */
  muted: string;
  /** Signature colour */
  accent: string;
  /** Supporting colour */
  accent2: string;
  /** True when bg is dark (logo and chrome switch to light ink) */
  dark: boolean;
}

export interface Project {
  slug: string;
  name: string;
  index: string;
  /** Short uppercase label used on cards */
  category: string;
  /** Short word set in Six Caps on cards */
  cardTitle: string;
  tagline: string;
  summary: string;
  problem: string;
  steps: { title: string; body: string }[];
  features: { title: string; body: string }[];
  stack: { group: string; items: string[] }[];
  highlights: { title: string; body: string; file?: string }[];
  numbers: { value: string; label: string; note?: string }[];
  status: string;
  timeline: string;
  team: string;
  repo: string;
  live?: string;
  theme: ProjectTheme;
  motif: MotifKind;
}

export const PROJECTS: Project[] = [
  {
    slug: "summaid",
    name: "SummAID",
    index: "01",
    category: "AI CLINICAL INTELLIGENCE",
    cardTitle: "SUMMAID",
    tagline: "On-premise AI that turns patient records into cited summaries.",
    summary:
      "A clinical assistant that reads a patient's report PDFs and writes a structured summary — medical journey, current status, action plan — where every claim links back to the exact source passage. It runs fully on-premise: a local Llama 3 through Ollama and an encrypted PostgreSQL store.",
    problem:
      "Clinicians lose time reading long, multi-report patient histories, and cloud LLMs are off the table for protected health data.",
    steps: [
      { title: "Parse", body: "PDFs are read with PyMuPDF (Tesseract OCR as fallback) and split into ~500-character chunks with overlap." },
      { title: "Encrypt & embed", body: "Each chunk is stored encrypted with pgcrypto beside a 768-dim nomic-embed-text vector in pgvector." },
      { title: "Hybrid retrieve", body: "Section regex (FINDINGS / IMPRESSION), vector cosine distance and keyword search run together — text is decrypted only inside SQL." },
      { title: "Continuity", body: "The previous summary and the doctor's edits are fed back as high-priority context, so summaries evolve instead of restarting." },
      { title: "Parallel generation", body: "The specialty is classified (universal, oncology, speech), then journey, status and plan are extracted concurrently, plus specialty-specific data." },
      { title: "Safety & render", body: "Deterministic temporal filters drop stale plan items, output is schema-validated, and the UI renders cards with clickable citations." },
    ],
    features: [
      { title: "Glass-box citations", body: "Every line of the summary opens the source PDF at the cited passage." },
      { title: "Patient RAG chat", body: "Ask questions about a patient's history, with citations and speech-to-text input." },
      { title: "Allergy safety gate", body: "A drug-specific allergy check blocks printing the digital prescription." },
      { title: "Oncology & audiology views", body: "Tumour-size trends, TNM staging and biomarkers, plus audiogram charts." },
      { title: "Doctor edits", body: "Append-only edits are merged at read time and carried into the next summary." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "Vite", "Tailwind", "react-pdf", "Recharts", "jsPDF"] },
      { group: "Backend", items: ["FastAPI", "SQLAlchemy", "psycopg2"] },
      { group: "Data", items: ["PostgreSQL", "pgvector", "pgcrypto"] },
      { group: "AI", items: ["Ollama · Llama 3 8B", "nomic-embed-text", "PyMuPDF", "Tesseract"] },
    ],
    highlights: [
      { title: "Encrypted-at-rest RAG", body: "Chunks stay encrypted in Postgres; decryption happens inside the retrieval SQL while vector search still runs.", file: "backend/main.py" },
      { title: "Parallel specialty routing", body: "One classification call routes the case, then the summary sections are generated concurrently with asyncio.gather.", file: "backend/parallel_prompts.py" },
      { title: "Temporal safety filter", body: "A deterministic pass removes plan items that are already completed, past-dated or duplicated before anything reaches the doctor.", file: "backend/parallel_prompts.py" },
    ],
    numbers: [
      { value: "768", label: "dimension embeddings" },
      { value: "3", label: "specialty pipelines", note: "universal · oncology · speech" },
      { value: "85/86", label: "QA test cases passed", note: "internal QA report" },
    ],
    status: "Working prototype — demo-complete with seeded patients, test plan and demo video.",
    timeline: "Nov 2025 — Dec 2025",
    team: "Team project · core code by me",
    repo: "https://github.com/Vishwas721/SummAID",
    theme: { bg: "#E3EAF4", surface: "#F4F7FB", ink: "#0F1E36", muted: "#4A5B78", accent: "#2563EB", accent2: "#F2B134", dark: false },
    motif: "summaid",
  },
  {
    slug: "krama",
    name: "Krama",
    index: "02",
    category: "VERIFIED UI TUTORIAL ENGINE",
    cardTitle: "KRAMA",
    tagline: "Ask how to do something in an app. An agent does it in a real browser, proves every step, and turns it into a tutorial.",
    summary:
      "Krama turns a question like “how do I create a repository?” into a tutorial built from the real application, never a generated video of a made-up one. It drafts an outline, waits for a human to approve it, then drives an isolated headless Chromium one action at a time: it looks at the page before each step and verifies what actually changed after it. Only steps that provably happened become the Verified Workflow, which compiles into an interactive tutorial, a narrated MP4 or a “do it for me” replay.",
    problem:
      "Screen-recorded tutorials are slow to make and go stale; AI video hallucinates interfaces, which is useless when someone has to click the exact button.",
    steps: [
      { title: "Ask", body: "A plain-language question about a web app — “how do I create a repository?” — becomes a task with a target site." },
      { title: "Plan", body: "An LLM drafts a short outline of the task. Nothing runs yet." },
      { title: "Approve", body: "A human approves the outline first. Runs move through a strict state machine — queued, running, paused, verified, failed, cancelled — enforced in Python and in SQL." },
      { title: "Run", body: "Playwright drives headless Chromium: observe the page, decide one action, act. Targets resolve role/name → text → ARIA, with vision only as a last resort." },
      { title: "Verify", body: "A layered verifier checks the cheapest reliable signal first — URL and DOM, then ARIA, then network — and a step counts only at ≥ 0.8 confidence with real evidence of change." },
      { title: "Learn", body: "The Verified Workflow compiles into an interactive tutorial with highlights and narration, a Remotion MP4, or a replay that needs no LLM at all." },
    ],
    features: [
      { title: "Plan, approve, execute", body: "No action touches a site before a human signs off the outline." },
      { title: "Human takeover", body: "A paused run hands the live page to its owner for a login wall or CAPTCHA they solve themselves — never automated solving." },
      { title: "Self-healing locators", body: "When a stored target misses, elements are scored against its fingerprint; only a clear winner heals live." },
      { title: "UI drift checks", body: "Stored workflows re-run on a schedule; an outage or bot wall is “blocked”, never “outdated”." },
      { title: "Do it for me", body: "A verified workflow replays the task on the user's behalf, deterministically." },
      { title: "Narrated exports", body: "Piper voices each step on the CPU and Remotion renders the tutorial to video." },
    ],
    stack: [
      { group: "Backend", items: ["Python 3.12", "FastAPI", "Pydantic v2", "SQLAlchemy 2", "Alembic"] },
      { group: "Browser", items: ["Playwright", "Headless Chromium", "rrweb"] },
      { group: "AI", items: ["Gemini 2.5 Flash", "Groq", "Ollama (dev)"] },
      { group: "Data", items: ["PostgreSQL 16", "Redis · arq", "Docker", "Gitea"] },
      { group: "Frontend", items: ["Next.js", "TypeScript", "Tailwind"] },
      { group: "Media", items: ["Piper TTS", "Remotion", "FFmpeg"] },
    ],
    highlights: [
      { title: "Verified means proven", body: "Every expected condition must pass, at least one signal must show the action changed something, and confidence must reach 0.8 — otherwise the step is “skipped” for a human. Vision (0.7) can add evidence but never verifies a step alone.", file: "backend/app/verifier/layered.py" },
      { title: "Heal only with a margin", body: "Candidates score 0.30 name + 0.20 container + 0.20 form + 0.20 stable attribute + 0.10 position; a heal needs ≥ 0.75 and a 0.15 lead over the runner-up, so Gitea's three “Update Settings” buttons never get confused.", file: "backend/app/agent/healer.py" },
      { title: "Page text is data, never instructions", body: "Everything read from a page goes to the LLM inside an untrusted block with tag-like text escaped, so a web page can't hijack the agent.", file: "backend/app/llm/untrusted.py" },
      { title: "One state machine, enforced twice", body: "Run states are a transition table in Python, and every transition is a conditional UPDATE in SQL using the same table — the two can't drift apart.", file: "backend/app/runs/states.py" },
    ],
    numbers: [
      { value: "9/10", label: "reliability gate", note: "gate ≥ 8/10 · gemini-2.5-flash" },
      { value: "18.4s", label: "average verified run", note: "5 steps · 1 LLM call" },
      { value: "282", label: "merged pull requests", note: "215 of them mine" },
      { value: "14", label: "architecture decisions", note: "written as ADRs" },
    ],
    status: "In active development — Phase 7 (Krama on any website) in progress.",
    timeline: "Oct 2026 — present",
    team: "Duo — with Nachiketha K G (I own the backend)",
    repo: "https://github.com/NachikethaKG/Krama",
    theme: { bg: "#07060F", surface: "#121026", ink: "#F4F1FF", muted: "#8C84B8", accent: "#FF4FD8", accent2: "#A3E635", dark: true },
    motif: "krama",
  },
  {
    slug: "nagarikone",
    name: "NagarikOne",
    index: "03",
    category: "CIVIC GOVERNANCE PLATFORM",
    cardTitle: "NAGARIK",
    tagline: "Snap a civic problem. AI routes it to the right department.",
    summary:
      "A civic issue-reporting platform: citizens photograph a pothole, garbage pile or broken streetlight in a mobile app, in any language, and Gemini translates, categorises, prioritises and routes it — while municipal and department admins work it on a live dashboard with heatmaps, SLAs and a department leaderboard.",
    problem:
      "Civic complaints arrive unstructured, duplicated and multilingual, and tracking which department owns them — and holding it accountable — is manual.",
    steps: [
      { title: "Report", body: "The citizen submits a photo, GPS location and a description from the Expo app." },
      { title: "Understand", body: "Gemini translates to English and returns category, priority, urgency (1–5) and the owning department." },
      { title: "Verify", body: "Gemini vision classifies the photo; if image and text agree the report is AI-verified, otherwise it waits for review." },
      { title: "De-duplicate", body: "A PostGIS proximity check within a 24-hour window upvotes an existing report instead of creating a new one." },
      { title: "Resolve", body: "Admins approve and set an SLA; the department resolves with a proof photo, earning leaderboard points — live over Socket.io." },
    ],
    features: [
      { title: "Multilingual reporting", body: "Report in any language; AI translates for the department." },
      { title: "Two-signal AI check", body: "Text category and image category must agree before a report is trusted." },
      { title: "Geo duplicate merging", body: "Nearby repeats become upvotes on one report." },
      { title: "Live heatmap", body: "Leaflet heatmap and map view of every open issue." },
      { title: "SLA leaderboard", body: "Departments earn points for resolving, with a bonus inside the SLA." },
    ],
    stack: [
      { group: "Mobile", items: ["Expo", "React Native", "expo-camera", "react-native-maps"] },
      { group: "Admin web", items: ["React 19", "Vite", "Chart.js", "Leaflet"] },
      { group: "Backend", items: ["Node · Express 5", "Sequelize", "Socket.io", "JWT"] },
      { group: "Data & AI", items: ["PostgreSQL", "PostGIS", "Cloudinary", "Gemini 1.5 Flash"] },
    ],
    highlights: [
      { title: "Image × text verification", body: "Two independent Gemini signals have to agree before a report skips manual review.", file: "server/routes/reportRoutes.js" },
      { title: "PostGIS duplicate merge", body: "ST_DWithin on report geometry, filtered by category and a 24-hour window, turns repeats into upvotes.", file: "server/routes/reportRoutes.js" },
      { title: "SLA-weighted gamification", body: "50 points per resolution, +25 inside the SLA — feeding a public department leaderboard.", file: "server/routes/reportRoutes.js" },
    ],
    numbers: [
      { value: "5", label: "role levels", note: "citizen → super-admin" },
      { value: "24h", label: "duplicate window" },
      { value: "+25", label: "SLA bonus points" },
    ],
    status: "Hackathon prototype — deployed web dashboard and mobile build.",
    timeline: "Sep 2025 — Nov 2025",
    team: "Hackathon team · core code by me",
    repo: "https://github.com/Vishwas721/NagarikONE",
    live: "https://nagarikone.vercel.app",
    theme: { bg: "#F9EAE1", surface: "#FDF5EF", ink: "#2A1508", muted: "#7A5642", accent: "#EA580C", accent2: "#1D4ED8", dark: false },
    motif: "nagarikone",
  },
  {
    slug: "privex",
    name: "Privex",
    index: "04",
    category: "AGENTIC AI GUARDIAN",
    cardTitle: "PRIVEX",
    tagline: "A desktop AI guardian. The LLM suggests — code decides.",
    summary:
      "A Windows 'AI guardian' that watches the screen, blacks out secrets like passwords and API keys while you're in a meeting, builds a searchable memory of what you've been doing and checks text for phishing — all routed through an agent graph where a deterministic risk engine, not the model, decides what needs approval.",
    problem:
      "Agentic AI with access to personal data is risky when the model controls execution — and secrets leak through screen-sharing every day.",
    steps: [
      { title: "Capture", body: "A Node agent screenshots every second, downsizes to 1280px and posts it with active-window metadata to the core." },
      { title: "Detect", body: "YOLOv8 finds windows; each tracked window is cached as SAFE, SECRET or PENDING, and OCR runs only on new crops." },
      { title: "Redact", body: "Trigger words mark a window SECRET; if a call is active, a click-through overlay draws black bars over it." },
      { title: "Remember", body: "OCR text becomes one-line memories in pgvector, entities go to Neo4j, and a nightly cycle consolidates and purges." },
      { title: "Decide", body: "A LangGraph router picks the memory, firewall, phishing or chat agent; a hard-coded risk node sets approval, and every event lands in a hash-chained audit log." },
    ],
    features: [
      { title: "Live redaction overlay", body: "Black bars snap over secrets on screen whenever a meeting is detected." },
      { title: "Screen memory Q&A", body: "Ask what you were doing — answered from vector and graph context." },
      { title: "Phishing analysis", body: "LLM verdict with a heuristic fallback for urgency, authority and URL cues." },
      { title: "Human approval gate", body: "Risky actions stop at a deterministic gate, never at the model's discretion." },
      { title: "Tamper-evident ledger", body: "Audit rows carry a SHA-256 hash, shown in a ledger UI." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "Vite", "Tailwind 4"] },
      { group: "Backend", items: ["FastAPI", "Node · Express", "WebSockets", "pywin32"] },
      { group: "Data", items: ["PostgreSQL", "pgvector", "Neo4j"] },
      { group: "AI", items: ["LangGraph", "YOLOv8", "EasyOCR", "Ollama · Qwen 2.5", "Gemini"] },
    ],
    highlights: [
      { title: "LLM routes, code decides", body: "The risk engine is a hard-coded table — the file literally says “NEVER USE AN LLM HERE”.", file: "privex-core/core/graph.py" },
      { title: "Track-ID cached OCR", body: "YOLO runs every frame, but OCR only re-runs for new or changed windows, throttled per window.", file: "privex-core/services/frame_worker.py" },
      { title: "Click-through overlay", body: "An always-on-top transparent window using Win32 styles, gated by meeting detection from window titles and the mic/camera registry.", file: "privex-core/os_integration/overlay.py" },
    ],
    numbers: [
      { value: "1s", label: "screen capture interval" },
      { value: "4", label: "agents in the graph", note: "memory · firewall · phishing · chat" },
      { value: "24h", label: "memory retention window" },
    ],
    status: "Working prototype — core pipeline stable, PRD modules still growing.",
    timeline: "Mar 2026 — May 2026",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Privex",
    theme: { bg: "#0B0F0D", surface: "#141B17", ink: "#E4F0E8", muted: "#8DA597", accent: "#3BE07A", accent2: "#F5F5F0", dark: true },
    motif: "privex",
  },
  {
    slug: "glacies",
    name: "Glacies",
    index: "05",
    category: "TRANSIT DIGITAL TWIN",
    cardTitle: "GLACIES",
    tagline: "A digital twin of Bengaluru's transit, built to ask “what if”.",
    summary:
      "Glacies models Bengaluru's bus and metro network from open data, generates synthetic morning-peak demand, routes and assigns every trip, then compares any changed network against the baseline — travel time, waiting, transfers, crowding and access to jobs. It runs on a laptop.",
    problem:
      "Planners can't easily see what a timetable change, a route cut or a new corridor would do to commuters before they make it — city-scale models are expensive, closed and opaque.",
    steps: [
      { title: "Ingest", body: "BMTC and metro GTFS, OpenStreetMap, WorldPop population and a jobs proxy become one canonical network on H3 zones." },
      { title: "Route", body: "A Rust RAPTOR router, called from Python, builds zone-to-zone travel times for departures every minute across the morning peak." },
      { title: "Measure access", body: "The share of jobs reachable in 15 / 30 / 45 / 60 minutes, with inequality measured as a Gini coefficient." },
      { title: "Generate demand", body: "A doubly-constrained gravity model produces work and education trips, calibrated against metro gate counts." },
      { title: "Assign & crowd", body: "Trips are assigned with a crowding loop — fixed alternatives, a logit split and MSA averaging — giving loads per vehicle segment." },
      { title: "Compare & optimise", body: "Scenario files change headways, remove routes or add corridors; NSGA-II searches headways trading waiting time against fleet hours." },
    ],
    features: [
      { title: "Pro & Easy views", body: "A map workbench with Explore / Design / Compare / Data modes, and a plain-language view that answers one question with a shareable link." },
      { title: "Scenario builder", body: "Draw the draft network before running — removed routes dashed red, frequency changes amber, new routes ice." },
      { title: "What-If Lens", body: "A draggable before/after split across the map." },
      { title: "Background simulations", body: "Queued jobs with stage progress, cancelling, caching and recovery when a worker drops." },
      { title: "Honest numbers", body: "Every figure is badged Observed, Estimated, Simulated or Assumed." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "TypeScript", "Vite", "deck.gl", "MapLibre"] },
      { group: "Backend", items: ["Python", "FastAPI", "Typer CLI", "RQ · Valkey"] },
      { group: "Compute", items: ["Rust RAPTOR", "PyO3", "Polars", "DuckDB", "H3", "pymoo"] },
      { group: "Infra", items: ["PostGIS", "Docker Compose", "GitHub Actions"] },
    ],
    highlights: [
      { title: "Rust routing core", body: "RAPTOR with range searches, a parallel matrix build and journey bundles, exposed to Python through PyO3.", file: "crates/raptor/src" },
      { title: "Crowding-aware assignment", body: "A fixed choice set per trip, a logit split and method-of-successive-averages — no expensive re-routing every iteration.", file: "src/glacies/assignment/crowding.py" },
      { title: "Proven optimiser", body: "NSGA-II was validated by brute-forcing a two-route toy network and recovering its exact Pareto front.", file: "tests/test_optimise_toy.py" },
      { title: "Byte-identical builds", body: "Same data, scenario, config and seed rewrite identical Parquet; provenance labels are enforced in code.", file: "src/glacies/provenance.py" },
    ],
    numbers: [
      { value: "10,661", label: "zones" },
      { value: "9,964", label: "stops modelled" },
      { value: "822,775", label: "OD trips assigned" },
      { value: "2.04M", label: "boardings simulated" },
      { value: "21.9ms", label: "median one-to-one route" },
      { value: "26", label: "architecture decision records" },
    ],
    status: "In progress — data, routing, accessibility, demand, assignment, scenarios and UI are built; multi-objective optimisation is underway.",
    timeline: "Oct 2026 — present",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Glacies",
    theme: { bg: "#06090D", surface: "#0F171F", ink: "#E3EBF1", muted: "#94A6B3", accent: "#7FDCF2", accent2: "#FFB454", dark: true },
    motif: "glacies",
  },
  {
    slug: "panenka",
    name: "Panenka",
    index: "06",
    category: "FOOTBALL ANALYTICS",
    cardTitle: "PANENKA",
    tagline: "Football statistics, elevated.",
    summary:
      "A local-first football stats tracker. You log four numbers per player per match — rating, goals, assists, man of the match — and Panenka derives everything else: collectible player cards with an overall rating, position-fair rankings, 550+ achievement keywords, monthly honours and a Ballon d'Or. A read-only MCP server lets AI assistants query it.",
    problem:
      "Results alone say little about who is actually performing, and raw totals are unfair across positions and small samples.",
    steps: [
      { title: "Team sheet", body: "Log a match — score, and each player's rating, goals, assists and MOTM — validated with Zod and saved in one transaction." },
      { title: "Service layer", body: "Only the service layer touches the database; UI and MCP handlers go through it, enforced by a lint rule." },
      { title: "Pure stats", body: "Streaks, splits, records and form trends are pure functions with no I/O." },
      { title: "Rating model", body: "Nine per-game metrics are shrunk toward their group, z-scored within role, weighted per position and scaled to an OVR." },
      { title: "Everything else", body: "Attributes, tiers, archetypes, keywords, seasons and the Ballon d'Or build on top — and feed the pages and the MCP server." },
    ],
    features: [
      { title: "Collectible cards", body: "OVR, tier, six attributes, archetype and a holographic foil that tilts with the pointer." },
      { title: "The Codex", body: "550+ fixed keywords plus 24 dynamic families, from common to mythic." },
      { title: "Head to head", body: "Two cards face off with an overlaid radar and a 22-row tale of the tape." },
      { title: "Records wall", body: "A 23-column sortable leaderboard and record holders." },
      { title: "MCP server", body: "Six read-only tools so Claude Code can answer questions about the squad." },
    ],
    stack: [
      { group: "Frontend", items: ["Next.js 14", "React 18", "Tailwind", "shadcn/ui", "Recharts"] },
      { group: "Backend", items: ["Server Actions", "Prisma", "Zod"] },
      { group: "Data", items: ["PostgreSQL 16", "Docker Compose"] },
      { group: "AI & tests", items: ["MCP SDK", "Vitest"] },
    ],
    highlights: [
      { title: "Position-fair rating", body: "Sample-size shrinkage and per-position weight recipes — wingers are only compared with wingers.", file: "src/lib/stats/rating-model.ts" },
      { title: "Lint-enforced boundaries", body: "UI and MCP code can only reach data through the service layer.", file: ".eslintrc.json" },
      { title: "Keyword engine", body: "Ladders, feats and keywords minted per opponent, competition and season.", file: "src/lib/stats/keywords.ts" },
    ],
    numbers: [
      { value: "550+", label: "achievement keywords" },
      { value: "24", label: "dynamic keyword families" },
      { value: "23", label: "leaderboard columns" },
      { value: "6", label: "MCP tools" },
    ],
    status: "Working and in daily use — V1 complete, honours and Ballon d'Or added since.",
    timeline: "Oct 2026 — Nov 2026",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Panenka",
    theme: { bg: "#0B0A10", surface: "#16131F", ink: "#F1EDE4", muted: "#A39CB0", accent: "#FF6038", accent2: "#2CDDC2", dark: true },
    motif: "panenka",
  },
  {
    slug: "preuve",
    name: "Preuve",
    index: "07",
    category: "EVIDENCE-DRIVEN VALIDATION",
    cardTitle: "PREUVE",
    tagline: "Validate startup ideas with evidence, not opinions.",
    summary:
      "Preuve turns a startup idea into a hypothesis, open unknowns and target customer profiles, imports web research and keeps only the quotes it can verify on the live page, then maps competitors and scores prospects — with every AI statement labelled fact, inference or assumption.",
    problem:
      "Founders “validate” by asking people if they like an idea, and AI research tools confidently invent sources.",
    steps: [
      { title: "Intake", body: "An LLM breaks the idea into a hypothesis, unknowns and customer profiles, each scored on a weighted rubric." },
      { title: "Research", body: "A versioned Claude Code skill researches the idea and writes a schema-checked research pack." },
      { title: "Verify", body: "Preuve fetches every cited page itself and keeps a quote only if it appears verbatim." },
      { title: "Competitors", body: "Competitors survive only if their cited evidence survives; re-imports merge without overwriting edits." },
      { title: "Prospects", body: "Companies and contacts get a deterministic, explainable lead score backed by stored evidence." },
    ],
    features: [
      { title: "Claim guardrails", body: "A “fact” without evidence fails validation; citing a missing source raises an error." },
      { title: "Verbatim quote matcher", body: "Tolerant of smart quotes, dashes and ellipses — strict about the words." },
      { title: "Hybrid LLM router", body: "Local Qwen for small tasks, Gemini for synthesis, with validation, retries and fallbacks." },
      { title: "Explainable scores", body: "Every point in a score shows its reason and evidence ids." },
      { title: "Evidence dashboard", body: "Idea pages with verification badges, import history and competitor panels." },
    ],
    stack: [
      { group: "Frontend", items: ["Next.js", "TypeScript", "Tailwind 4"] },
      { group: "Backend", items: ["FastAPI", "SQLAlchemy 2 async", "Alembic", "arq"] },
      { group: "Data", items: ["PostgreSQL 16", "Redis 7", "SearXNG"] },
      { group: "AI", items: ["Ollama · Qwen 2.5", "Gemini", "Claude Code skill"] },
    ],
    highlights: [
      { title: "AI output is never evidence", body: "Citations are enforced in code, not in prompts — ungrounded claims are rejected.", file: "apps/api/app/llm/guardrails.py" },
      { title: "Research ≠ verification", body: "Claude Code researches; Preuve independently re-fetches every page to check each quote.", file: "apps/api/app/modules/research/pack.py" },
      { title: "Fragment matching", body: "NFKC normalisation, zero-width stripping, ellipsis-split ordered fragments of 8+ characters.", file: "apps/api/app/modules/research/matching.py" },
    ],
    numbers: [
      { value: "16/16", label: "quotes verified in a sample run" },
      { value: "18/22", label: "local-model benchmark score", note: "qwen2.5:7b, chosen over Llama 3.x" },
      { value: "5", label: "weighted rubric criteria" },
    ],
    status: "In progress — intake, research verification and competitors are done; prospect scoring is being built.",
    timeline: "Oct 2026 — present",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Preuve",
    theme: { bg: "#F1EBDD", surface: "#FAF6EE", ink: "#1E1A13", muted: "#6E6553", accent: "#C2361F", accent2: "#2F6B4F", dark: false },
    motif: "preuve",
  },
  {
    slug: "sisu",
    name: "Sisu",
    index: "08",
    category: "LEAD-GENERATION PIPELINE",
    cardTitle: "SISU",
    tagline: "Finds local businesses with broken websites and drafts the pitch.",
    summary:
      "A lead pipeline for freelance web developers: it finds local businesses in any city, audits their websites for fixable problems, drops the ones that don't need help and drafts a personalised cold email around the single strongest issue — leads land in PostgreSQL and are worked from a dashboard.",
    problem:
      "Finding small businesses that genuinely need web work — and writing outreach specific enough to get a reply — is slow manual work.",
    steps: [
      { title: "Discover", body: "Google Places plus OpenStreetMap with mirror failover; chains are skipped and known businesses excluded up front." },
      { title: "Scrape", body: "A shared Chromium visits four sites at a time and extracts emails, phone and socials — including Cloudflare-obfuscated emails." },
      { title: "Score", body: "Weighted site issues add up to a lead score; dead, healthy or unreachable businesses are disqualified." },
      { title: "Validate", body: "MX records are checked so drafts never go to dead domains." },
      { title: "Draft", body: "The email opens with the one issue the owner can verify in ten seconds, with opt-out and address built in." },
    ],
    features: [
      { title: "Website audit", body: "Nine weighted checks — from PHP errors and missing SSL to a stale © footer." },
      { title: "Three run modes", body: "Targeted city + niche, random, or a rotation that remembers its position." },
      { title: "Polite by design", body: "Random pacing, rate-limited geocoding and a daily lead cap." },
      { title: "Run panel", body: "Start, watch and stop pipeline runs from the dashboard with a live log." },
      { title: "Compliant drafts", body: "Opt-out line and postal address in every email." },
    ],
    stack: [
      { group: "Dashboard", items: ["Next.js 16", "React 19", "Tailwind 4"] },
      { group: "Pipeline", items: ["Python", "Playwright", "asyncpg", "BeautifulSoup", "dnspython"] },
      { group: "Data", items: ["PostgreSQL"] },
      { group: "Sources", items: ["Google Places API", "OpenStreetMap", "Nominatim", "Ollama (optional)"] },
    ],
    highlights: [
      { title: "Obfuscated email decoding", body: "Decodes Cloudflare email protection and filters placeholder and asset junk.", file: "extractor.py" },
      { title: "Always reaching further", body: "Known businesses are excluded before the per-run limit, so each run digs deeper into a city.", file: "discovery.py" },
      { title: "Safe process control", body: "The dashboard spawns the pipeline without a shell and kills the whole process tree on stop.", file: "dashboard/src/lib/pipelineRunner.ts" },
    ],
    numbers: [
      { value: "9", label: "weighted website checks" },
      { value: "100", label: "cities in rotation" },
      { value: "41", label: "business niches" },
    ],
    status: "Finished — feature-complete personal tool.",
    timeline: "Sep 2026 — Oct 2026",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Sisu",
    theme: { bg: "#0D1512", surface: "#15211C", ink: "#DDF5E8", muted: "#86A496", accent: "#34D399", accent2: "#FBBF24", dark: true },
    motif: "sisu",
  },
  {
    slug: "prism",
    name: "Prism",
    index: "09",
    category: "AI PRIOR AUTHORIZATION",
    cardTitle: "PRISM",
    tagline: "AI prior-authorization review, with the evidence attached.",
    summary:
      "A dashboard for nurses and claims reviewers: it reads the clinical PDF, extracts healthcare entities and asks GPT-4o to judge the case against a payer policy — returning APPROVED, DENIED or ACTION REQUIRED with the exact evidence quote, a criteria checklist and a drafted follow-up email.",
    problem:
      "Prior-authorization review means comparing clinical notes against dense payer policies by hand, and missing documentation causes long back-and-forth delays.",
    steps: [
      { title: "Intake", body: "A case is created with patient, policy, provider and SLA; Gold Card providers are auto-approved without AI." },
      { title: "Read", body: "Azure Document Intelligence OCRs the clinical PDF." },
      { title: "Extract", body: "Azure Text Analytics for Health pulls out medical entities." },
      { title: "Judge", body: "GPT-4o compares the note with the policy and returns strict JSON, validated and recovered if malformed." },
      { title: "Act", body: "The workboard shows the decision, checklist, evidence quote, PDF and a request-for-information draft." },
    ],
    features: [
      { title: "Three-way decision", body: "Approved, denied or action required — with the quote that decided it." },
      { title: "Auto-drafted follow-up", body: "Request-for-information emails generated from templates." },
      { title: "SLA queue", body: "Case board with SLA countdowns." },
      { title: "Gold Card bypass", body: "Trusted providers skip AI review entirely." },
      { title: "Split-screen review", body: "Decision and source PDF side by side." },
    ],
    stack: [
      { group: "Frontend", items: ["React 18", "Vite", "React Router", "react-pdf", "TanStack Table"] },
      { group: "Backend", items: ["FastAPI", "Pydantic"] },
      { group: "AI", items: ["Azure Document Intelligence", "Text Analytics for Health", "GPT-4o"] },
    ],
    highlights: [
      { title: "Three-stage pipeline", body: "OCR → healthcare entities → policy reasoning, each stage feeding the next.", file: "server/routes/analyze.py" },
      { title: "Schema-validated LLM output", body: "Status normalisation and recovery from fenced or nested JSON.", file: "server/services/llm_service.py" },
      { title: "Rules before AI", body: "A Gold Card check runs before any model call.", file: "server/services/patient_service.py" },
    ],
    numbers: [
      { value: "3", label: "decision outcomes" },
      { value: "3", label: "payer policies preloaded" },
    ],
    status: "Working prototype — MVP complete.",
    timeline: "Dec 2025 — Jan 2026",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Prism",
    theme: { bg: "#F3F0FA", surface: "#FBFAFE", ink: "#1B1530", muted: "#6A6185", accent: "#7C3AED", accent2: "#F59E0B", dark: false },
    motif: "prism",
  },
  {
    slug: "freelancehub",
    name: "FreelanceHub",
    index: "10",
    category: "FULL-STACK BIDDING PLATFORM",
    cardTitle: "FLHUB",
    tagline: "Post projects, bid, deliver — one marketplace.",
    summary:
      "A full-stack freelance marketplace: clients post projects, freelancers bid, the client accepts one and tracks the work through deliverables and approval — with role-based dashboards for clients, freelancers and admins.",
    problem:
      "Small clients and freelancers need a simple, structured way to post work, compare bids and manage delivery.",
    steps: [
      { title: "Sign in", body: "JWT or Google Sign-In, with client, freelancer or admin roles." },
      { title: "Post & bid", body: "Clients post projects; freelancers browse and bid." },
      { title: "Accept", body: "Accepting a bid runs in one MySQL transaction — accept, reject the rest, assign, notify." },
      { title: "Deliver", body: "Freelancers upload deliverables and request review; clients approve, also transactionally." },
    ],
    features: [
      { title: "Transactional bidding", body: "Bids and project state can never drift apart." },
      { title: "Deliverables flow", body: "Upload, download, review and approve." },
      { title: "Notifications & feed", body: "Activity feed and notification centre." },
      { title: "Custom dashboards", body: "Drag-and-drop widgets per role." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "Bootstrap 5", "Chart.js", "react-dnd"] },
      { group: "Backend", items: ["Node · Express 5", "JWT", "bcrypt", "multer"] },
      { group: "Data", items: ["MySQL"] },
    ],
    highlights: [
      { title: "Consistent bid acceptance", body: "A single transaction keeps every bid and the project in a valid state.", file: "backend/bidRoutes.js" },
      { title: "Role-gated routes", body: "authorizeRole middleware guards every endpoint by role.", file: "backend/authMiddleware.js" },
    ],
    numbers: [],
    status: "Finished — learning project; payments left as a stub.",
    timeline: "2025",
    team: "Solo",
    repo: "https://github.com/Vishwas721/FreelanceHub",
    theme: { bg: "#FFF3D1", surface: "#FFF9E8", ink: "#2D2A26", muted: "#776B55", accent: "#E8A317", accent2: "#1D4ED8", dark: false },
    motif: "freelancehub",
  },
  {
    slug: "artisanai",
    name: "ArtisanAI",
    index: "11",
    category: "AI STORYTELLING CO-PILOT",
    cardTitle: "ARTAI",
    tagline: "An AI co-pilot that tells an artisan's story.",
    summary:
      "Helps Indian artisans sell online: upload a product photo and details, and Gemini writes a brand-consistent description, origin story and hashtags in English and a regional language — plus a social plan, tone rewrites and a public showcase page.",
    problem:
      "Artisans struggle with product storytelling, marketing and online selling — time taken away from the craft itself.",
    steps: [
      { title: "Brand profile", body: "The artisan's voice is stored once and personalises every generation." },
      { title: "Upload", body: "Product photo to Cloudinary, plus materials, dimensions, care and target language." },
      { title: "Generate", body: "One multimodal Gemini call returns bilingual description, story and hashtags as JSON." },
      { title: "Publish", body: "Products get a certificate id and a public showcase page." },
    ],
    features: [
      { title: "Bilingual storytelling", body: "English plus a regional language from one photo." },
      { title: "Brand voice", body: "Every output follows the artisan's profile." },
      { title: "Social planner", body: "AI-generated posting plan." },
      { title: "Tone rewrite", body: "Regenerate in a different voice." },
      { title: "Showcase page", body: "A public page per artisan." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "Vite", "React Router"] },
      { group: "Backend", items: ["Node · Express 5", "multer", "Cloudinary"] },
      { group: "Data & AI", items: ["PostgreSQL", "Gemini 1.5 Flash", "ICP canister (Motoko)"] },
    ],
    highlights: [
      { title: "One call, two languages", body: "A single multimodal request returns structured JSON keyed by language.", file: "server/controllers/productController.js" },
      { title: "On-chain provenance (local)", body: "A minimal Motoko actor issues certificate ids; disabled in the hosted demo.", file: "server/canister/src/canister_backend/main.mo" },
    ],
    numbers: [
      { value: "2", label: "languages per product" },
      { value: "12–15", label: "hashtags per listing" },
    ],
    status: "Hackathon prototype — deployed.",
    timeline: "Sep 2025",
    team: "Hackathon team · code by me",
    repo: "https://github.com/Vishwas721/Artisan-AI",
    live: "https://artisan-ai-one.vercel.app",
    theme: { bg: "#F4E4D0", surface: "#FAF0E3", ink: "#3A2314", muted: "#80614A", accent: "#B5532E", accent2: "#2F5D50", dark: false },
    motif: "artisanai",
  },
  {
    slug: "honesta",
    name: "Honesta",
    index: "12",
    category: "RISK-BASED PROCTORING",
    cardTitle: "HNSTA",
    tagline: "Live, risk-scored proctoring for browser exams.",
    summary:
      "An online exam platform with real-time proctoring: the browser streams student behaviour over WebSockets, the server keeps a running risk score, warns the student and locks the exam past a threshold — and examiners can generate MCQ papers with Gemini.",
    problem: "Online exams are easy to cheat on, and manual invigilation doesn't scale.",
    steps: [
      { title: "Sign in", body: "Local or Google login with Postgres-backed sessions." },
      { title: "Observe", body: "The exam page listens for tab switches, keystrokes, mouse movement, copy-paste and screenshot keys." },
      { title: "Score", body: "Events stream over Socket.io and add weighted points to a server-side risk score." },
      { title: "Enforce", body: "Past 20 the student is warned; past 50 the exam locks permanently." },
    ],
    features: [
      { title: "Server-side risk score", body: "Weighted events with cooldowns, decided on the server." },
      { title: "Warn then lock", body: "Two thresholds, enforced in real time." },
      { title: "Copy & screenshot guard", body: "Copy-paste blocked and the clipboard wiped on PrintScreen." },
      { title: "AI question papers", body: "Gemini generates validated four-option MCQs." },
    ],
    stack: [
      { group: "Frontend", items: ["React 19", "Bootstrap", "Recharts", "Zustand"] },
      { group: "Backend", items: ["Node · Express", "Socket.io", "Passport"] },
      { group: "Data & AI", items: ["PostgreSQL", "Gemini 2.0 Flash"] },
    ],
    highlights: [
      { title: "Server-authoritative scoring", body: "Weights, cooldowns and thresholds live on the server, not the client.", file: "backend/server.js" },
      { title: "Client proctoring hooks", body: "Visibility, input and clipboard listeners wired into the exam page.", file: "frontend/src/components/ExamPage.js" },
    ],
    numbers: [
      { value: "20", label: "warning threshold" },
      { value: "50", label: "lock threshold" },
    ],
    status: "Finished — student project.",
    timeline: "2025",
    team: "Solo",
    repo: "https://github.com/Vishwas721/Honesta",
    theme: { bg: "#111114", surface: "#1A1A20", ink: "#F3F3F1", muted: "#9A9AA5", accent: "#FF4D4D", accent2: "#FACC15", dark: true },
    motif: "honesta",
  },
];

/** The three projects featured in the home page's pinned section */
export const FEATURED_SLUGS = ["summaid", "krama", "nagarikone"] as const;

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

export const projectHref = (slug: string) => `/projects/${slug}`;

/** Next project in roster order, wrapping around */
export const getNextProject = (slug: string) => {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
};
