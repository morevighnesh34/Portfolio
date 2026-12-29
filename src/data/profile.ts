export type ProjectId = 'handsign' | 'reelpilot' | 'ratelimiter' | 'querybee' | 'cpuscheduler';

export interface RepoLanguage {
  name: string;
  bytes: number;
  color: string;
}

export interface ProjectDossier {
  id: ProjectId;
  index: string;
  codeName: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  year: string;
  stars: number;
  repoUrl: string;
  liveUrl?: string;
  primaryLang: string;
  stack: string[];
  languages: RepoLanguage[];
  highlights: string[];
  architectureNote: string;
  specs: Array<{ label: string; value: string }>;
}

export const PROFILE = {
  name: 'Vighnesh More',
  shortName: 'V.MORE',
  handle: 'morevighnesh34',
  role: 'Software & Systems Builder',
  subtitle:
    'MCA 1st year at NMITD Dadar and BSc IT graduate (8.8 CGPA) from M. L. Dahanukar College, Vile Parle. Turning ideas into working software across computer vision, Android accessibility, backend systems, and algorithms.',
  location: 'Mumbai, India',
  coords: '19.0760° N · 72.8777° E',
  phone: '9167608068',
  phoneFormatted: '+91 9167608068',
  email: 'morevighnesh123@gmail.com',
  snapshotDate: '2026-12-27',
  socials: {
    github: 'https://github.com/morevighnesh34',
    leetcode: 'https://leetcode.com/u/Vighnesh1234/',
    codeforces: 'https://codeforces.com/profile/iLikeBiryani',
    instagram: 'https://www.instagram.com/vighnesh_34_/',
  },
  handles: {
    github: 'morevighnesh34',
    leetcode: 'Vighnesh1234',
    codeforces: 'iLikeBiryani',
    instagram: '@vighnesh_34_',
  },
} as const;

export const GITHUB_STATS = {
  publicRepos: 7,
  shippedProjects: 5,
  totalStars: 5,
  totalContributions: 134,
  commits: 128,
  pullRequests: 1,
  activeDays: 18,
  recentDays: [
    { date: '2025-12-28', count: 23 },
    { date: '2025-12-29', count: 16 },
    { date: '2026-01-01', count: 13 },
    { date: '2026-01-02', count: 9 },
    { date: '2026-01-06', count: 2 },
    { date: '2026-01-07', count: 3 },
    { date: '2026-01-12', count: 2 },
    { date: '2026-01-13', count: 1 },
    { date: '2026-12-10', count: 13 },
    { date: '2026-12-11', count: 5 },
    { date: '2026-12-14', count: 2 },
    { date: '2026-12-15', count: 5 },
    { date: '2026-12-16', count: 7 },
    { date: '2026-12-18', count: 2 },
    { date: '2026-12-19', count: 1 },
    { date: '2026-12-23', count: 5 },
    { date: '2026-12-25', count: 3 },
    { date: '2026-12-27', count: 12 },
  ],
};

// Aggregated real byte counts from the 4 public software repositories
export const AGGREGATE_LANGUAGES: RepoLanguage[] = [
  { name: 'Python', bytes: 1781108, color: '#3b82f6' },
  { name: 'TypeScript', bytes: 690007, color: '#06b6d4' },
  { name: 'JavaScript', bytes: 233209, color: '#eab308' },
  { name: 'Java', bytes: 160270, color: '#f97316' },
  { name: 'Kotlin', bytes: 159859, color: '#a855f7' },
  { name: 'CSS / HTML', bytes: 129838, color: '#ec4899' },
  { name: 'Rust', bytes: 30208, color: '#ff4f1f' },
  { name: 'PowerShell', bytes: 12127, color: '#64748b' },
];

export const PROJECTS: ProjectDossier[] = [
  {
    id: 'handsign',
    index: '01',
    codeName: 'SYS_ISL_STUDIO',
    title: 'HandSign',
    tagline: 'Real-time Indian Sign Language translator for web, desktop & Android',
    summary:
      'Pairs a shared React 19 + TypeScript studio with a Python 3.12 + MediaPipe recognition engine. Detects static alphabet A–Z, digits 0–9, dynamic J/Z gestures, and body-aware word signs, assembling confirmed signs into spoken sentences via WebSocket.',
    category: 'COMPUTER VISION / CROSS-PLATFORM',
    year: '2026',
    stars: 2,
    repoUrl: 'https://github.com/morevighnesh34/HandSign',
    primaryLang: 'Python / TypeScript',
    stack: ['Python 3.12', 'MediaPipe', 'React 19', 'TypeScript', 'Tauri 2', 'Rust', 'Capacitor'],
    languages: [
      { name: 'Python', bytes: 1781108, color: '#3b82f6' },
      { name: 'TypeScript', bytes: 690007, color: '#06b6d4' },
      { name: 'Rust', bytes: 30208, color: '#ff4f1f' },
      { name: 'Other', bytes: 17107, color: '#64748b' },
    ],
    highlights: [
      'Honest 4-state confidence layer (CONFIRMED / TENTATIVE / UNCERTAIN / UNKNOWN) stops weak poses from polluting sentences.',
      'Single React studio packaged as Web/PWA, Tauri 2 Windows app, and Android Capacitor companion.',
      'Local-first loopback architecture; datasets, participant landmarks, and logs stay strictly untracked.',
      'Includes uploaded image & recorded video analysis with timestamped uncertainty intervals.',
    ],
    architectureNote:
      'WebSocket frame pipeline separates live capture, MediaPipe landmark extraction, model fallback resolution (v3 → v2 → v1), and confidence-gated sentence commit.',
    specs: [
      { label: 'RUNTIME', value: 'Web/PWA · Tauri 2 · Capacitor · PySide6' },
      { label: 'MODELS', value: 'A–Z (v3) · 0–9 · Dynamic J/Z · Word' },
      { label: 'TRANSPORT', value: 'Local WebSocket (127.0.0.1:8000)' },
      { label: 'LICENSE', value: 'MIT · CI passing workflow' },
    ],
  },
  {
    id: 'reelpilot',
    index: '02',
    codeName: 'SVC_A11Y_OVERLAY',
    title: 'ReelPilot',
    tagline: 'Voice- & gesture-controlled Android accessibility overlay',
    summary:
      'Native Android utility in Kotlin 2.2.21 and Jetpack Compose enabling hands-free navigation of vertical feeds (Instagram, YouTube, Facebook) via Android AccessibilityService swipes, SpeechRecognizer commands, and a floating WindowManager overlay.',
    category: 'ANDROID / ACCESSIBILITY',
    year: '2026',
    stars: 1,
    repoUrl: 'https://github.com/morevighnesh34/ReelPilot',
    primaryLang: 'Kotlin',
    stack: ['Kotlin 2.2', 'Jetpack Compose', 'Material 3', 'AccessibilityService', 'SpeechRecognizer', 'SDK 36'],
    languages: [
      { name: 'Kotlin', bytes: 159859, color: '#a855f7' },
      { name: 'Java', bytes: 5989, color: '#f97316' },
      { name: 'PowerShell', bytes: 2147, color: '#64748b' },
    ],
    highlights: [
      'Explicit 4-state live binding monitor (Connected / Connecting / Disconnected / Disabled) with a 15-second grace window and 5-second health check.',
      'Push-to-talk and hands-free voice command routing for Next, Previous, Back, Pause, and Resume.',
      'Smart, Timer, and Manual modes — zero accounts, zero cloud services, zero saved recordings.',
      'Guards protected Android screens, launchers, and itself from unintended automatic gestures.',
    ],
    architectureNote:
      'Never caches a fake boolean for accessibility binding: observes real Android settings changes, live gateway callbacks, and safely detaches on onUnbind/onDestroy.',
    specs: [
      { label: 'TARGET', value: 'Android 8.0+ (API 26 → SDK 36)' },
      { label: 'PACKAGE', value: 'com.reelpilot.app · v2.0.0' },
      { label: 'PRIVACY', value: '100% on-device · no recordings' },
      { label: 'BUILD', value: 'Gradle 8.13 · AGP 8.13.2 · JDK 17' },
    ],
  },
  {
    id: 'ratelimiter',
    index: '03',
    codeName: 'AOP_GUARD_NODE',
    title: 'API Rate-Limiter & Monitor',
    tagline: 'Sliding-window Spring AOP rate limiter with live traffic console',
    summary:
      'Built for MCA Semester 1 (MCA12 – Advanced Java, Roll C26073). Enforces centralized sliding-window rate limits using custom @RateLimit annotations and Spring AOP, logs every allowed/blocked attempt to MySQL 8 via JdbcTemplate, and serves a live-polling JSP monitor.',
    category: 'BACKEND / DISTRIBUTED PATTERNS',
    year: '2026',
    stars: 1,
    repoUrl: 'https://github.com/morevighnesh34/API-Rate-Limiter-Monitor',
    primaryLang: 'Java',
    stack: ['Java 23', 'Spring Boot 3.5', 'Spring AOP', 'JdbcTemplate', 'MySQL 8', 'JSP/JSTL'],
    languages: [
      { name: 'Java', bytes: 151431, color: '#f97316' },
      { name: 'JavaScript', bytes: 35143, color: '#eab308' },
      { name: 'CSS', bytes: 17907, color: '#ec4899' },
    ],
    highlights: [
      'Thread-safe sliding-window store backed by Map<String, List<Long>> and lambda removeIf pruning.',
      'Returns standards-compliant HTTP 429 Too Many Requests with live Retry-After & metadata headers.',
      'Database-backed rate rules take effect immediately without restarting the Spring Boot server.',
      'Custom JSP StatusBadgeTag and admin dashboard polling summary chips and filtered logs every 1.5s.',
    ],
    architectureNote:
      'Public /portal exercises 4 protected endpoints (/api/login, /api/otp, /api/search, /api/export) intercepted centrally by RateLimitAspect before controller execution.',
    specs: [
      { label: 'COURSE', value: 'MCA Sem 1 · MCA12 Advanced Java' },
      { label: 'ENGINE', value: 'Spring AOP @RateLimit + MySQL 8' },
      { label: 'POLLING', value: '1.5s live admin sync + unblock' },
      { label: 'ARTIFACT', value: 'target/rate-limiter.war (Maven)' },
    ],
  },
  {
    id: 'querybee',
    index: '04',
    codeName: 'EMBED_BOT_EDGE',
    title: 'QueryBee',
    tagline: 'Embeddable college-assistant chatbot widget via Dialogflow',
    summary:
      'Drop-in floating chat widget and Express proxy connecting campus portals to Google Cloud Dialogflow. Includes a standalone embed script (widget-standalone.js), trial harness, and a college portal demo built for M. L. Dahanukar College of Commerce (Autonomous), Mumbai.',
    category: 'FULL-STACK / CONVERSATIONAL UI',
    year: '2025',
    stars: 1,
    repoUrl: 'https://github.com/morevighnesh34/QueryBee',
    liveUrl: 'https://query-bee-mauve.vercel.app',
    primaryLang: 'JavaScript',
    stack: ['React 18', 'Vite 6', 'Tailwind CSS', 'Radix UI', 'Express 4', 'Dialogflow', 'Vercel'],
    languages: [
      { name: 'JavaScript', bytes: 196913, color: '#eab308' },
      { name: 'HTML', bytes: 55024, color: '#ff4f1f' },
      { name: 'CSS', bytes: 54237, color: '#ec4899' },
    ],
    highlights: [
      'Packaged both as a React component (querybee-widget.jsx) and a framework-agnostic widget-standalone.js embed.',
      'Serverless Express API proxies POST /api/dialogflow via Google service-account env configuration.',
      'Vercel routing pairs static Vite build with serverless Node backend under one deployment.',
      'Built around real student queries for M. L. Dahanukar College of Commerce (Autonomous).',
    ],
    architectureNote:
      'Decouples host college DOM from intent resolution: embed snippet mounts an isolated Radix/Framer drawer that exchanges session tokens with /api/dialogflow.',
    specs: [
      { label: 'LIVE URL', value: 'query-bee-mauve.vercel.app' },
      { label: 'BACKEND', value: 'Express 4 · @google-cloud/dialogflow' },
      { label: 'DEPLOY', value: 'Vercel (@vercel/static-build + node)' },
      { label: 'HOST DEMO', value: 'Dahanukar College Portal, Mumbai' },
    ],
  },
  {
    id: 'cpuscheduler',
    index: '05',
    codeName: 'SIM_CPU_SCHED',
    title: 'CPU Process Scheduler',
    tagline: 'Console Java simulator for FCFS, Priority & Round Robin scheduling',
    summary:
      'Built for MCA Data Structures Practical (JDK 17+ / 21). Simulates First-Come First-Served, Non-preemptive Priority, and Round Robin CPU scheduling with ASCII Gantt charts, waiting/turnaround metrics, CPU utilization, linear search, and comparator sorting.',
    category: 'OPERATING SYSTEMS / DATA STRUCTURES',
    year: '2026',
    stars: 0,
    repoUrl: 'https://github.com/morevighnesh34/CPU-Process-Scheduler-CLI-',
    primaryLang: 'Java',
    stack: ['Java 21', 'ArrayList', 'ArrayDeque', 'PriorityQueue', 'CircularQueue', 'Comparator'],
    languages: [
      { name: 'Java', bytes: 15305, color: '#f97316' },
    ],
    highlights: [
      'Custom fixed-capacity array CircularQueue powers Round Robin time-quantum preemption and re-queueing.',
      'FCFS uses an ArrayDeque FIFO ready queue while Non-preemptive Priority uses a Comparator-backed min-heap PriorityQueue.',
      'Side-by-side comparison mode benchmarks average waiting time and turnaround time across all three algorithms (q = 2).',
      'Includes linear search by PID, arrival-time/PID comparator sorting, and 5 preloaded sample processes.',
    ],
    architectureNote:
      'Separates process storage (ArrayList) from scheduling runs so FCFS, Priority, and Round Robin execute nondestructively and render Segment timelines.',
    specs: [
      { label: 'COURSE', value: 'MCA Data Structures Practical' },
      { label: 'STRUCTURES', value: 'ArrayDeque · PriorityQueue · CircularQueue' },
      { label: 'METRICS', value: 'Waiting · Turnaround · CPU Utilization %' },
      { label: 'RUNTIME', value: 'Java JDK 17+ (tested JDK 21) CLI' },
    ],
  },
];

export const LEETCODE_STATS = {
  username: 'Vighnesh1234',
  displayName: 'iLikeBiryani',
  ranking: 1542117,
  streak: 51,
  totalActiveDays: 58,
  badge: '50 Days Badge 2026',
  solved: {
    all: 116,
    easy: 70,
    medium: 39,
    hard: 7,
    acSubmissions: 144,
    easySub: 82,
    mediumSub: 54,
    hardSub: 8,
  },
  languages: [
    { name: 'C++', count: 111 },
    { name: 'Java', count: 4 },
    { name: 'JavaScript', count: 1 },
  ],
  tags: {
    fundamental: [
      { name: 'Array', count: 67 },
      { name: 'String', count: 23 },
      { name: 'Two Pointers', count: 18 },
      { name: 'Sorting', count: 15 },
      { name: 'Simulation', count: 7 },
      { name: 'Matrix', count: 4 },
      { name: 'Enumeration', count: 4 },
      { name: 'Stack', count: 3 },
      { name: 'Linked List', count: 2 },
    ],
    intermediate: [
      { name: 'Math', count: 43 },
      { name: 'Hash Table', count: 20 },
      { name: 'Binary Search', count: 15 },
      { name: 'Bit Manipulation', count: 10 },
      { name: 'Greedy', count: 8 },
      { name: 'Tree', count: 6 },
      { name: 'Depth-First Search', count: 6 },
      { name: 'Recursion', count: 6 },
      { name: 'Breadth-First Search', count: 4 },
      { name: 'Sliding Window', count: 3 },
      { name: 'Ordered Set', count: 1 },
      { name: 'Brainteaser', count: 1 },
    ],
    advanced: [
      { name: 'Dynamic Programming', count: 12 },
      { name: 'Game Theory', count: 7 },
      { name: 'Backtracking', count: 2 },
      { name: 'Divide & Conquer', count: 2 },
      { name: 'Trie', count: 1 },
      { name: 'Union-Find', count: 1 },
      { name: 'Segment Tree', count: 1 },
    ],
  },
  // Exact verified submissionCalendar entries from LeetCode GraphQL API
  calendar: [
    { date: '2026-08-06', count: 8 },
    { date: '2026-08-07', count: 8 },
    { date: '2026-08-08', count: 4 },
    { date: '2026-08-09', count: 3 },
    { date: '2026-08-10', count: 6 },
    { date: '2026-08-11', count: 1 },
    { date: '2026-08-12', count: 5 },
    { date: '2026-08-13', count: 7 },
    { date: '2026-08-14', count: 7 },
    { date: '2026-08-15', count: 7 },
    { date: '2026-08-16', count: 9 },
    { date: '2026-08-17', count: 4 },
    { date: '2026-08-18', count: 16 },
    { date: '2026-08-19', count: 5 },
    { date: '2026-08-20', count: 11 },
    { date: '2026-08-21', count: 12 },
    { date: '2026-08-22', count: 6 },
    { date: '2026-08-23', count: 11 },
    { date: '2026-08-24', count: 6 },
    { date: '2026-08-25', count: 1 },
    { date: '2026-08-26', count: 6 },
    { date: '2026-08-27', count: 1 },
    { date: '2026-08-28', count: 1 },
    { date: '2026-08-29', count: 7 },
    { date: '2026-08-30', count: 2 },
    { date: '2026-08-31', count: 6 },
    { date: '2026-09-01', count: 2 },
    { date: '2026-09-02', count: 1 },
    { date: '2026-09-03', count: 1 },
    { date: '2026-09-04', count: 1 },
    { date: '2026-09-05', count: 1 },
    { date: '2026-09-06', count: 1 },
    { date: '2026-09-07', count: 1 },
    { date: '2026-09-08', count: 2 },
    { date: '2026-09-09', count: 1 },
    { date: '2026-09-10', count: 1 },
    { date: '2026-09-11', count: 1 },
    { date: '2026-09-12', count: 1 },
    { date: '2026-09-13', count: 1 },
    { date: '2026-09-14', count: 1 },
    { date: '2026-09-15', count: 1 },
    { date: '2026-09-16', count: 1 },
    { date: '2026-09-17', count: 1 },
    { date: '2026-09-18', count: 1 },
    { date: '2026-09-19', count: 1 },
    { date: '2026-09-20', count: 1 },
    { date: '2026-09-21', count: 1 },
    { date: '2026-09-22', count: 1 },
    { date: '2026-09-23', count: 1 },
    { date: '2026-09-24', count: 2 },
    { date: '2026-09-25', count: 1 },
    { date: '2026-09-27', count: 1 },
    { date: '2026-09-28', count: 2 },
    { date: '2026-09-30', count: 1 },
    { date: '2026-10-01', count: 3 },
    { date: '2026-10-03', count: 1 },
    { date: '2026-10-06', count: 1 },
    { date: '2026-10-09', count: 1 },
  ],
  recentAc: [
    {
      title: 'Minimum Insertions to Balance a Parentheses String',
      slug: 'minimum-insertions-to-balance-a-parentheses-string',
      date: '2026-10-09',
    },
    { title: 'Minimum Depth of Binary Tree', slug: 'minimum-depth-of-binary-tree', date: '2026-10-06' },
    { title: "Pascal's Triangle II", slug: 'pascals-triangle-ii', date: '2026-10-03' },
    { title: 'Valid Parentheses', slug: 'valid-parentheses', date: '2026-10-01' },
    { title: 'Find the Difference', slug: 'find-the-difference', date: '2026-09-30' },
    { title: 'Fizz Buzz', slug: 'fizz-buzz', date: '2026-09-28' },
    { title: 'Arranging Coins', slug: 'arranging-coins', date: '2026-09-28' },
    { title: 'Detect Capital', slug: 'detect-capital', date: '2026-09-27' },
  ],
};

export interface CfProblem {
  id: string;
  contestId: number;
  index: string;
  name: string;
  rating: number;
  tags: string[];
  lang: string;
}

export const CODEFORCES_STATS = {
  handle: 'iLikeBiryani',
  accepted: 16,
  totalSubmissions: 17,
  wrongAnswers: 1,
  compiler: 'C++20 (GCC 13-64)',
  problems: [
    { id: '546A', contestId: 546, index: 'A', name: 'Soldier and Bananas', rating: 800, tags: ['brute force', 'implementation', 'math'], lang: 'C++20' },
    { id: '791A', contestId: 791, index: 'A', name: 'Bear and Big Brother', rating: 800, tags: ['implementation'], lang: 'C++20' },
    { id: '2247A', contestId: 2247, index: 'A', name: 'Zero Sum', rating: 800, tags: ['constructive algorithms', 'dp', 'number theory'], lang: 'C++20' },
    { id: '617A', contestId: 617, index: 'A', name: 'Elephant', rating: 800, tags: ['math'], lang: 'C++20' },
    { id: '281A', contestId: 281, index: 'A', name: 'Word Capitalization', rating: 800, tags: ['implementation', 'strings'], lang: 'C++20' },
    { id: '2248A', contestId: 2248, index: 'A', name: 'You Delete, I Delete', rating: 800, tags: ['greedy'], lang: 'C++20' },
    { id: '339A', contestId: 339, index: 'A', name: 'Helpful Maths', rating: 800, tags: ['greedy', 'implementation', 'sortings', 'strings'], lang: 'C++20' },
    { id: '236A', contestId: 236, index: 'A', name: 'Boy or Girl', rating: 800, tags: ['brute force', 'implementation', 'strings'], lang: 'C++20' },
    { id: '112A', contestId: 112, index: 'A', name: 'Petya and Strings', rating: 800, tags: ['implementation', 'strings'], lang: 'C++20' },
    { id: '263A', contestId: 263, index: 'A', name: 'Beautiful Matrix', rating: 800, tags: ['implementation'], lang: 'C++20' },
    { id: '50A', contestId: 50, index: 'A', name: 'Domino piling', rating: 800, tags: ['greedy', 'math'], lang: 'C++20' },
    { id: '158A', contestId: 158, index: 'A', name: 'Next Round', rating: 800, tags: ['*special', 'implementation'], lang: 'C++20' },
    { id: '282A', contestId: 282, index: 'A', name: 'Bit++', rating: 800, tags: ['implementation'], lang: 'C++20' },
    { id: '231A', contestId: 231, index: 'A', name: 'Team', rating: 800, tags: ['brute force', 'greedy'], lang: 'C++20' },
    { id: '71A', contestId: 71, index: 'A', name: 'Way Too Long Words', rating: 800, tags: ['strings'], lang: 'C++20' },
    { id: '4A', contestId: 4, index: 'A', name: 'Watermelon', rating: 800, tags: ['brute force', 'math'], lang: 'C++20' },
  ] as CfProblem[],
};

export const EDUCATION = [
  {
    code: 'STEP-01',
    shortStop: 'Borivali',
    shortTitle: '10th SSC',
    period: '2021',
    status: 'COMPLETE',
    degree: 'Secondary School Certificate (10th)',
    yearNote: 'SSC Board Foundation',
    institution: 'St. Francis High School',
    campus: 'Borivali, Mumbai',
    metricLabel: 'STAGE',
    metricValue: 'SSC · 2021',
    details: [
      'Completed secondary schooling with strong aptitude in mathematics, logic, and computer basics.',
    ],
  },
  {
    code: 'STEP-02',
    shortStop: 'Bhayandar',
    shortTitle: '12th Science',
    period: '2021 — 2023',
    status: 'COMPLETE',
    degree: 'Higher Secondary Certificate (12th Science)',
    yearNote: 'Science Stream',
    institution: 'Abhinav College',
    campus: 'Bhayandar, Mumbai Metropolitan Region',
    metricLabel: 'STREAM',
    metricValue: 'SCIENCE',
    details: [
      'Focused on physics, chemistry, and mathematics before transitioning into software engineering and IT.',
    ],
  },
  {
    code: 'STEP-03',
    shortStop: 'Vile Parle',
    shortTitle: 'BSc IT · 8.8',
    period: '2023 — 2026',
    status: 'COMPLETE',
    degree: 'B.Sc. in Information Technology (BSc IT)',
    yearNote: 'Autonomous Undergraduate Program',
    institution: 'M. L. Dahanukar College of Commerce',
    campus: 'Vile Parle, Mumbai',
    metricLabel: 'CGPA',
    metricValue: '8.8 / 10.0',
    details: [
      'Built strong fundamentals in data structures, databases, web engineering, software architecture, and OOP.',
      'Built and deployed QueryBee — an embeddable Dialogflow chatbot widget demonstrated on the Dahanukar College portal.',
    ],
  },
  {
    code: 'STEP-04',
    shortStop: 'CET 2026',
    shortTitle: 'MCA CET',
    period: '2026',
    status: 'MILESTONE',
    degree: 'MAH-MCA-CET Entrance Exam',
    yearNote: 'Postgraduate Admissions',
    institution: 'State Common Entrance Test Cell, Maharashtra',
    campus: 'Mumbai',
    metricLabel: 'SCORE',
    metricValue: '96 %tile',
    details: [
      'Secured 96 percentile in MAH-MCA-CET, earning admission into NMITD Dadar for MCA.',
    ],
  },
  {
    code: 'STEP-05',
    shortStop: 'Dadar',
    shortTitle: 'MCA (Pursuing)',
    period: '2026 — 2028',
    status: 'ACTIVE',
    degree: 'Master of Computer Applications (MCA)',
    yearNote: '1st Year · Semester 1 · Roll C26073',
    institution: 'Navinchandra Mehta Institute of Technology & Development (NMITD)',
    campus: 'Dadar, Mumbai',
    metricLabel: 'STATUS',
    metricValue: 'PURSUING',
    details: [
      'Built sliding-window API Rate-Limiter & Real-Time Traffic Monitor for MCA12 Advanced Java (Spring Boot 3.5, Spring AOP, JdbcTemplate, MySQL 8, JSP).',
      'Built CPU Process Scheduler CLI in Java demonstrating ArrayDeque (FCFS), PriorityQueue, and a custom array-based CircularQueue (Round Robin).',
      'Developing HandSign (real-time ISL studio) and ReelPilot (Android AccessibilityService overlay) alongside DSA problem solving.',
    ],
  },
];

export const STACK_MATRIX = [
  {
    domain: 'SYSTEMS & BACKEND',
    items: ['Java 23', 'Spring Boot 3.5', 'Spring AOP', 'JdbcTemplate', 'MySQL 8', 'Express 4', 'JSP / JSTL'],
  },
  {
    domain: 'AI & COMPUTER VISION',
    items: ['Python 3.12', 'MediaPipe', 'OpenCV', 'Dialogflow', 'Confidence Gating', 'WebSocket Streaming'],
  },
  {
    domain: 'FRONTEND & CROSS-PLAT',
    items: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Tauri 2 (Rust)', 'Capacitor', 'Framer Motion'],
  },
  {
    domain: 'MOBILE & ANDROID',
    items: ['Kotlin 2.2', 'Jetpack Compose', 'Material 3', 'AccessibilityService', 'SpeechRecognizer', 'WindowManager'],
  },
  {
    domain: 'DSA & TOOLING',
    items: ['C++20 (GCC 13)', 'Git & GitHub Actions', 'Maven', 'Gradle', 'Vercel', 'PowerShell'],
  },
];

export const PLAIN_TEXT_RESUME = `================================================================
VIGHNESH MORE — SOFTWARE & SYSTEMS PORTFOLIO DOSSIER
Mumbai, India  |  19.0760 N, 72.8777 E
Phone: +91 9167608068  |  Email: morevighnesh123@gmail.com
GitHub:     https://github.com/morevighnesh34
LeetCode:   https://leetcode.com/u/Vighnesh1234/  (iLikeBiryani)
Codeforces: https://codeforces.com/profile/iLikeBiryani
Instagram:  https://www.instagram.com/vighnesh_34_/
================================================================

EDUCATION PATH
  [2021]      10th Grade (SSC)
              St. Francis High School, Borivali, Mumbai
  [2021-2023] 12th Grade (Science)
              Abhinav College, Bhayandar
  [2023-2026] BSc IT — 8.8 / 10.0 CGPA
              M. L. Dahanukar College of Commerce, Vile Parle, Mumbai
  [2026]      MAH-MCA-CET — 96 Percentile
  [2026-2028] MCA — Pursuing (1st Year, Sem 1 · Roll C26073)
              NMITD, Dadar, Mumbai

SELECTED SYSTEMS
  01. HandSign (Python 3.12, MediaPipe, React 19, TS, Tauri 2, Capacitor)
      Real-time Indian Sign Language translator for web, Windows & Android.
      4-state honest confidence layer, WebSocket streaming, MIT license.
      https://github.com/morevighnesh34/HandSign

  02. ReelPilot (Kotlin 2.2, Jetpack Compose, AccessibilityService, API 26-36)
      Hands-free voice & gesture Android accessibility overlay (v2.0.0).
      4-state live binding monitor, SpeechRecognizer routing, local-only.
      https://github.com/morevighnesh34/ReelPilot

  03. API Rate-Limiter & Traffic Monitor (Java 23, Spring Boot 3.5, AOP, MySQL)
      Sliding-window HTTP 429 guard with Retry-After, JdbcTemplate logging,
      live-updating DB rules, custom JSP tag, 1.5s polling admin dashboard.
      https://github.com/morevighnesh34/API-Rate-Limiter-Monitor

  04. QueryBee (React 18, Vite 6, Express 4, Google Dialogflow, Vercel)
      Embeddable college-assistant chatbot widget with standalone script.
      Demo: https://query-bee-mauve.vercel.app

  05. CPU Process Scheduler CLI (Java 21, ArrayDeque, PriorityQueue, CircularQueue)
      Console OS scheduler comparing FCFS, Non-preemptive Priority & Round Robin
      with ASCII Gantt charts, waiting/turnaround metrics & CPU utilization.
      https://github.com/morevighnesh34/CPU-Process-Scheduler-CLI-

DSA & COMPETITIVE PROGRAMMING
  LeetCode   : 116 solved (70 Easy / 39 Med / 7 Hard), 51-day streak,
               58 active days, 50 Days Badge 2026, primary C++ (111).
  Codeforces : iLikeBiryani — 16 unique AC / 17 submissions (94.1%), C++20.
================================================================
`;
