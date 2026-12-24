export const me = {
  name: "Shahzaib Ahmad",
  role: "Full-stack developer and AI engineer",
  place: "Gujranwala, Pakistan",
  email: "shahzaibahmediftikharahmed@gmail.com",
  linkedin: "https://linkedin.com/in/shahzaibahmad-computer-scientist",
  github: "https://github.com/shahzaibdev-bit",
  whatsapp: "https://wa.me/923456795100",
};

export type Work = {
  id: string; name: string; what: string; role: string; when: string; image?: string; alt: string; second?: string; secondAlt?: string; caption?: string;
  url?: string; urlLabel?: string; stats: [string, string][]; points: string[]; tech: string[];
};

export const work: Work[] = [
  {
    id: "bugchase", name: "BugChase", role: "Founder and lead developer", when: "2025 to now",
    what: "A live bug bounty marketplace that connects companies with security researchers.",
    image: "/img/bugchase.webp", alt: "The BugChase home page", url: "https://bugchase.com", urlLabel: "bugchase.com",
    stats: [["145", "researchers onboarded"], ["4", "Python microservices"], ["5", "user roles"]],
    points: [
      "AI triage filters spam, finds duplicate reports and writes summaries. A human expert makes the final call.",
      "Chat and report updates appear within seconds, using a Redis state-versioning system I built to get around Vercel's lack of persistent WebSockets.",
      "Stripe-backed escrow covers top-ups, payouts and platform fees, with a full transaction ledger.",
    ],
    tech: ["React", "TypeScript", "Express", "MongoDB", "Redis", "FastAPI"],
  },
  {
    id: "gms", name: "GMS Fans", role: "Full-stack developer", when: "2026",
    what: "An ERP and public website for a fan manufacturer, with the ERP delivered in two months.",
    image: "/img/erp-dashboard.webp", alt: "The GMS Fans ERP dashboard, showing sales, profit, stock value and daily activity",
    second: "/img/gms.webp", secondAlt: "The GMS Fans website, with a wooden ceiling fan on a red background", caption: "Demo mode with sample data", url: "https://gmsfans-landingpage.vercel.app", urlLabel: "See the website",
    stats: [["56", "database tables"], ["46", "reports"], ["176", "automated tests"]],
    points: [
      "Purchasing, production, stock, sales, payroll and accounting share one system, so one entry updates the rest.",
      "Every product shows its true cost and profit, down to the copper wire and screws.",
      "Urdu price lists and spoken Urdu payment reminders for local users.",
    ],
    tech: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "GSAP"],
  },
  {
    id: "coppersync", name: "CopperSync", role: "Full-stack developer", when: "Oct to Dec 2025",
    what: "A manufacturing ERP for a copper wire and metal works factory.",
    alt: "An illustration of CopperSync: a gate pass with three approvals, its ledger entries and the cost per kilogram", caption: "Illustration. The real system is private.",
    stats: [["~50", "people use it daily"], ["5", "departments"], ["3", "months to build"]],
    points: [
      "One click posts to warehouse stock and the general ledger in a single database transaction.",
      "Costing follows raw copper, varnish, packing and overhead, including the weight gained from varnish.",
      "Gate passes need three approvals: supervisor, administrator and accountant.",
    ],
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Zod"],
  },
];

export const more: { name: string; what: string; tech: string; image?: string; url?: string }[] = [
  { name: "SalonBook", what: "Booking app with customer and owner roles. Led a student team of 4 to 5, recognised at the university showcase.", tech: "React Native, Expo, Firebase", image: "/img/salonbook.webp" },
  { name: "Real-Time Chat", what: "Live messaging with image sharing and online presence. Led a student team of 4 to 5.", tech: "MERN, JWT", image: "/img/chat.webp", url: "https://mern-chat-5slh.vercel.app/" },
  { name: "Gemini-Style Chat", what: "AI chatbot with sign-in and saved chat history.", tech: "Gemini API, Appwrite", image: "/img/gemini.webp", url: "https://gemini-chat-ai-appwrite-wq9z.vercel.app/" },
  { name: "CoinPlus", what: "Live cryptocurrency dashboard with 25% faster chart loading.", tech: "CoinGecko API, Chart.js, Ant Design", url: "https://coin-pulse-snowy.vercel.app/" },
  { name: "LinkedIn Content Pipeline", what: "Researches topics, writes drafts, asks for approval on WhatsApp, then publishes.", tech: "n8n, Tavily API" },
  { name: "AI Email Assistant", what: "Flags important mail, drafts replies and sends WhatsApp summaries.", tech: "n8n, WhatsApp" },
];

export type Skill = { name: string; icon: string; group: string; note: string };
export const skills: Skill[] = [
  { name: "TypeScript", icon: "typescript", group: "Language", note: "BugChase, GMS Fans and CopperSync are all written in it." },
  { name: "JavaScript", icon: "javascript", group: "Language", note: "Everyday language, alongside TypeScript." },
  { name: "Python", icon: "python", group: "Language", note: "Runs BugChase's four microservices." },
  { name: "React", icon: "react", group: "Frontend", note: "The front end of BugChase and the GMS Fans ERP." },
  { name: "Next.js", icon: "nextdotjs", group: "Frontend", note: "Both factory ERPs, the GMS Fans website and this site." },
  { name: "React Native", icon: "expo", group: "Mobile", note: "SalonBook, built with Expo." },
  { name: "Tailwind CSS", icon: "tailwindcss", group: "Frontend", note: "Styles this site." },
  { name: "GSAP", icon: "gsap", group: "Frontend", note: "Motion on the GMS Fans website and on this page." },
  { name: "Node.js", icon: "nodedotjs", group: "Backend", note: "Powers the BugChase back end." },
  { name: "Express", icon: "express", group: "Backend", note: "The BugChase API." },
  { name: "FastAPI", icon: "fastapi", group: "Backend", note: "Identity checks, duplicate detection, severity scoring and asset discovery." },
  { name: "Socket.IO", icon: "socketdotio", group: "Backend", note: "Real-time messaging and updates." },
  { name: "PostgreSQL", icon: "postgresql", group: "Database", note: "56 tables behind the GMS Fans ERP, plus CopperSync's ledger." },
  { name: "Supabase", icon: "supabase", group: "Database", note: "Row-level security on both factory ERPs." },
  { name: "MongoDB", icon: "mongodb", group: "Database", note: "BugChase data, with Atlas Search for finding duplicates." },
  { name: "Redis", icon: "redis", group: "Database", note: "Keeps BugChase chat and reports live without a refresh." },
  { name: "Firebase", icon: "firebase", group: "Database", note: "The SalonBook back end." },
  { name: "Gemini API", icon: "googlegemini", group: "AI", note: "BugChase triage and the Gemini-Style Chat." },
  { name: "Ollama", icon: "ollama", group: "AI", note: "Part of the BugChase triage pipeline." },
  { name: "n8n", icon: "n8n", group: "Automation", note: "The LinkedIn pipeline and the email assistant." },
  { name: "Stripe", icon: "stripe", group: "Payments", note: "Escrow, payouts and fees on BugChase." },
  { name: "Vercel", icon: "vercel", group: "Hosting", note: "Hosts BugChase and the GMS Fans website." },
  { name: "Git", icon: "git", group: "Tools", note: "Version control and code review." },
  { name: "Zod", icon: "zod", group: "Tools", note: "Stops invalid data reaching CopperSync's ledger." },
];

export const process = [
  { t: "Call", d: "20 minutes, free" }, { t: "Scope", d: "Written quote in 24 hours" },
  { t: "Build", d: "Daily updates, live preview" }, { t: "Launch", d: "14 days of free fixes" },
];

/** Typing test lines. Lowercase and lightly punctuated so they feel good to type. */
export const lines = [
  "good software feels quiet, it lets people get on with their work.",
  "a factory runs on copper wire, clean data and hot tea.",
  "every bug has a story, and most of them start on a friday.",
  "ship small, listen closely and fix the thing that hurts first.",
  "the best interface is the one nobody has to explain.",
  "fifty people open this system every morning before the machines start.",
  "write the test, then write the code, then go outside for a while.",
  "a ledger never forgets, so be kind to your future self.",
  "slow is smooth, smooth is fast, and fast is fun.",
  "name things well and half the documentation writes itself.",
  "an honest error message is worth ten silent failures.",
  "somewhere a researcher just found the bug before the attacker did.",
  "keep the query simple and the index close.",
  "type like nobody is watching, because the keyboard certainly is.",
];
