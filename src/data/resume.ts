export type SectionId =
  | 'intro'
  | 'about'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'contact';

export interface IslandSectionMeta {
  id: SectionId;
  label: string;
}

export const SECTIONS: IslandSectionMeta[] = [
  { id: 'intro', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export interface ProjectItem {
  title: string;
  subtitle: string;
  teamLabel?: string;
  stack: string[];
  description: string;
  formalHighlights: string[];
  isFlagship?: boolean;
  isCompact?: boolean;
  externalUrl?: string;
  externalLabel?: string;
  githubUrl?: string;
  demoUrl?: string;
  screenshotUrl?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary?: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const RESUME_DATA = {
  name: 'Shivam Gupta',
  introTagline: 'B.Tech IT student at VIT Pune, seeking software development internships',
  location: 'Pune, Maharashtra',
  email: 'guptajii.sg4@gmail.com',
  previousPortfolioUrl: 'https://shivam-gupta.surge.sh',
  previousPortfolioLabel: 'shivam-gupta.surge.sh',
  resumePdfPath: '/Shivam_Gupta_Resume.pdf',
  resumePdfFilename: 'Shivam_Gupta_Resume.pdf',

  // First-person website About copy grounded in the new résumé summary
  aboutText:
    "I'm an IT student at VIT Pune (CGPA 8.68) building full-stack, AI-integrated, and database-driven apps in Python, Java, TypeScript/React, and SQL. Lately I've worked on an industry-mentored cybersecurity platform, billing tools, and a blockchain traceability app. Outside class, I've spent over two years in our college coding club and handled finance compliance for a virtual team, and I'm looking for a software development internship.",

  // Formal summary for the printable résumé modal
  formalSummary:
    'Information Technology undergraduate at VIT Pune (CGPA 8.68) who builds full-stack, AI-integrated and database-driven applications in Python, Java, TypeScript/React and SQL. Projects include an industry-mentored multi-agent cybersecurity platform, a billing and inventory system, and a blockchain-based traceability app. Leadership across a 2+ year run in a coding club and a finance role, increasing event turnout and cost efficiency. Seeking software development internship and placement opportunities.',

  education: [
    {
      degree: 'B.Tech, Information Technology',
      institution: 'Vishwakarma Institute of Technology, Pune',
      period: '2024 – 2028',
      score: 'Current CGPA: 8.68',
    },
    {
      degree: 'Senior Secondary (XII), CBSE – Science',
      institution: 'New Horizon Public School, Raigad',
      period: '2024',
      score: '86.40%',
    },
    {
      degree: 'Secondary (X), CBSE',
      institution: 'DAV Public School, Sector 10, New Panvel, Navi Mumbai',
      period: '2022',
      score: '91.20%',
    },
  ] satisfies EducationItem[],

  // All 6 main projects newest & strongest first, plus the personal portfolio as a small 7th entry
  projects: [
    {
      title: 'CyberShield AI',
      subtitle: 'Multi-Agent Cybersecurity & Fraud Detection Platform',
      teamLabel: 'Team of 4 · Mentored by Alta Tecnologia Solutions',
      stack: ['TypeScript', 'React', 'Supabase', 'Docker'],
      isFlagship: true,
      description:
        'I worked on a cybersecurity and fraud detection platform where six AI agents check an email, URL, domain, IP, or file using live DNS, VirusTotal, and AbuseIPDB data. If an agent runs into a missing API key, a 20-second timeout, or invalid output, it falls back to deterministic rules so the check still finishes. After a live demo to our project guide and mentor, we received a non-monetary sponsorship letter and completion certificate from Alta Tecnologia.',
      formalHighlights: [
        'Co-built a platform (mentored by Alta Tecnologia Solutions) where six collaborating AI agents analyse an email, URL, domain, IP or file and stream a verdict, IOC list and remediation steps, grounded in real DNS, VirusTotal and AbuseIPDB data.',
        'Designed a safe fallback so each agent switches to deterministic rules on a missing API key, 20 s timeout or invalid LLM output, and the investigation still completes.',
        'Developed an explainable fraud simulator: 8 weighted signals feed a logistic score, transactions at 60%+ go to a 5-agent deep path with a policy engine, and a SAR draft is generated for analyst review.',
        'Secured and shipped it with Supabase auth and per-user row-level security, a 64 KiB request cap, 8-request concurrency limit (HTTP 429), PDF reports and a non-root Docker image.',
        'Demoed live to the project guide and industry mentor; received a non-monetary sponsorship letter and project completion certificate from Alta Tecnologia.',
      ],
    },
    {
      title: 'BillFlow',
      subtitle: 'Billing & Inventory Management Software',
      teamLabel: 'Team of 4',
      stack: ['Python', 'CustomTkinter', 'MySQL', 'ReportLab'],
      description:
        'I helped build a 3,600+ line desktop app for managing products, customers, and bills on a MySQL database with admin and user logins. It handles GST, discounts, loyalty tiers, and automatic PDF invoices, alongside a light/dark dashboard for revenue and low stock.',
      formalHighlights: [
        'Co-built a 3,600+ line desktop app with login, admin/user roles, and product, customer and bill management on a MySQL database with connection pooling.',
        'Implemented billing with GST, discounts and customer loyalty tiers, plus automatic PDF invoice generation.',
        'Created a dashboard and analytics module for revenue, top products and customers, and low-stock tracking, with light/dark themes.',
      ],
    },
    {
      title: 'TrustHarvest',
      subtitle: 'Blockchain-Based Agricultural Supply Chain Traceability',
      teamLabel: 'Team of 4 · Research paper co-author',
      stack: ['Flask', 'SQLite', 'Web3.py', 'Ganache', 'Chart.js'],
      description:
        'I helped build a web app that gives each farm batch a Batch ID and QR code and stores its hash on a local Ethereum chain so anyone can spot tampering. We built portals for farmers, transporters, retailers, admins, and consumers, and I co-authored the research paper for Engineering Design Innovation at VIT Pune.',
      formalHighlights: [
        'Co-built a web app that gives every product batch a unique Batch ID and QR code, and stores its hash on a local Ethereum chain (Web3.py + Ganache) so tampering is detectable.',
        'Developed role-based portals for farmers, transporters, retailers, admins and consumers, with QR-scan journey view, customer feedback and Chart.js analytics dashboards.',
        "Co-authored the project's research paper (Engineering Design Innovation, VIT Pune).",
      ],
    },
    {
      title: 'ReturnX',
      subtitle: 'Frequency-Based Billing Engine & Inventory Management',
      teamLabel: 'Team of 4 · Research paper co-author',
      stack: ['Java', 'Swing', 'MySQL', 'JDBC'],
      description:
        'I worked on a Java desktop billing app that applies discounts based on how often a customer visits and updates stock automatically after every sale. We structured it in modular OOP layers with prepared statements against SQL injection, and I co-authored the research paper for SY B.Tech EDI at VIT Pune.',
      formalHighlights: [
        "Co-developed a Java desktop system that applies discounts based on a customer's visit count, with automatic stock updates after every sale and basic sales and stock reports.",
        'Designed a layered, modular OOP architecture (authentication, customer, billing, discount, inventory, reporting) with role-based access and prepared statements against SQL injection.',
        "Co-authored the project's research paper (SY B.Tech EDI, VIT Pune).",
      ],
    },
    {
      title: 'AI-Powered Multi-Intersection Traffic Management',
      subtitle: 'Adaptive Signal-Control & Green-Wave Prototype',
      teamLabel: 'Team of 4 · Research paper co-author',
      stack: ['Python', 'YOLOv3', 'OpenCV'],
      description:
        'I helped design an adaptive traffic signal prototype using YOLOv3 vehicle detection and OpenCV lane counting to adjust green times and clear emergency vehicles. I reviewed 9 papers to find design gaps, helped build the Python and HTML simulation, and co-authored the research paper.',
      formalHighlights: [
        'Co-designed an adaptive signal-control system using YOLOv3 vehicle and emergency-vehicle detection, OpenCV lane-wise counting, density-based green times, emergency override and green-wave coordination.',
        'Reviewed 9 papers to identify design gaps, built a Python + HTML simulation prototype, and co-authored the research paper.',
      ],
    },
    {
      title: 'AI Language Translator',
      subtitle: 'Local LLM Translation Web App',
      stack: ['Python', 'Streamlit', 'LangChain', 'Ollama'],
      description:
        'I built a web app that translates text into any language using Llama 3.1 (8B) running locally through Ollama, with no paid API. It connects a LangChain prompt-model-parser pipeline to a Streamlit interface with error handling.',
      formalHighlights: [
        'Developed a web app that translates text into any language using Llama 3.1 (8B) running locally through Ollama, with no paid API.',
        'Built a LangChain prompt-model-parser pipeline with a Streamlit interface and error handling.',
      ],
    },
    {
      title: 'Personal Resume Website',
      subtitle: 'Earlier Static Portfolio (shivam-gupta.surge.sh)',
      stack: ['HTML', 'CSS', 'JavaScript', 'Surge'],
      isCompact: true,
      externalUrl: 'https://shivam-gupta.surge.sh',
      externalLabel: 'shivam-gupta.surge.sh',
      description:
        'I designed and built my earlier personal portfolio with HTML, CSS, and JavaScript and deployed it live on Surge.',
      formalHighlights: [
        'Designed and built a personal portfolio website with HTML, CSS and JavaScript, deployed live on Surge.',
      ],
    },
  ] satisfies ProjectItem[],

  experience: [
    {
      role: 'Head of Publicity & Outreach',
      organization: 'GedIT Coding Club, Vishwakarma Institute of Technology, Pune',
      period: 'Sep 2026 – Oct 2026',
      highlights: [],
    },
    {
      role: 'Head of Finance & Compliance',
      organization: 'Udanix Services (Virtual)',
      period: 'Jan 2025 – Aug 2026',
      summary:
        'I kept financial records and handled compliance across multiple projects, working with other teams to keep delivery on track. The cost plans I put together improved cost efficiency by 20%.',
      highlights: [
        'Managed financial records and ensured regulatory compliance across multiple projects.',
        'Developed financial strategies that improved cost efficiency by 20%.',
        'Collaborated with multidisciplinary teams to support project delivery.',
      ],
    },
    {
      role: 'Public Relations Coordinator',
      organization: 'GedIT Coding Club, Vishwakarma Institute of Technology, Pune',
      period: 'Aug 2024 – Dec 2024',
      summary:
        'I organized coding events, workshops, and tech talks while running outreach on campus. Those efforts grew student participation by 50%.',
      highlights: [
        'Organized coding events that increased student participation by 50%.',
        'Developed outreach strategies that enhanced the club’s visibility on campus.',
        'Coordinated workshops and tech talks to foster engagement among members.',
      ],
    },
  ] satisfies ExperienceItem[],

  skills: [
    {
      category: 'Programming',
      items: ['Python', 'Java', 'C', 'C++', 'JavaScript', 'TypeScript', 'SQL / MySQL'],
    },
    {
      category: 'Web & Backend',
      items: ['HTML', 'CSS', 'React', 'Node.js', 'Flask', 'REST APIs', 'Supabase', 'SQLite', 'UI/UX Design'],
    },
    {
      category: 'AI & Security',
      items: ['LLM agents (Vercel AI SDK, LangChain, Ollama)', 'YOLO / OpenCV', 'Blockchain (Web3.py, Ganache)'],
    },
    {
      category: 'Data',
      items: ['Data Analysis', 'Statistics', 'Power BI', 'MS Excel', 'Google Sheets', 'DBMS'],
    },
    {
      category: 'Tools',
      items: ['VS Code', 'Docker', 'Google Colab', 'Figma', 'Canva', 'Claude', 'ChatGPT', 'Gemini', 'Lovable'],
    },
    {
      category: 'Languages',
      items: ['English (Written)', 'Hindi (Spoken)'],
    },
  ] satisfies SkillGroup[],

  socialLinks: [
    {
      label: 'GitHub',
      display: 'github.com/guptajiisg4-stack',
      href: 'https://github.com/guptajiisg4-stack',
    },
    {
      label: 'LinkedIn',
      display: 'linkedin.com/in/shivam-gupta-a6797b372',
      href: 'https://www.linkedin.com/in/shivam-gupta-a6797b372',
    },
  ],
} as const;
