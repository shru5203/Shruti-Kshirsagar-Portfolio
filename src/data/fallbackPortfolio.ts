import type {
  CertificationEntry,
  EducationEntry,
  ExperienceItem,
  Project,
  SkillItem,
} from "@/types";

export const PROFILE = {
  brand: "SHRUTI.",
  fullName: "Shruti Kshirsagar",
  roleTitle: "Software Developer",
  location: "Pune, Maharashtra",
  email: "shrutikshirsagar05@gmail.com",
  phone: "+91 9356269169",
  resumePath: "/resume/ShrutiKshirsagar_Resume.pdf",
  linkedinUrl:
    process.env.NEXT_PUBLIC_LINKEDIN_URL ||
    "https://in.linkedin.com/in/shruti-kshirsagar-381090255",
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || "",
  positioning:
    "Building Scalable Web Applications, REST APIs & Cross-Platform Mobile Experiences.",
  summary:
    "Full Stack Software Developer with 2+ years of experience developing responsive web and cross-platform mobile applications across the full SDLC. Proficient in React.js, Next.js, React Native, and React-Query, with strong backend experience in Node.js, Express.js, REST APIs, MongoDB, and MySQL. Successfully delivered 5+ web/mobile projects and 10+ functional modules, focusing on scalable architecture, API performance, and Agile collaboration.",
};

export const FALLBACK_EXPERIENCES: ExperienceItem[] = [
  {
    id: 1,
    company: "Vionsys IT Solutions India Pvt. Ltd.",
    position: "Software Developer",
    location: "Pune",
    startDate: "Dec 2025",
    endDate: "Present",
    description:
      "Developed and contributed to 5+ web and mobile application projects using the MERN Stack and React Native in an Agile development environment.",
    highlights: [
      "Developed and contributed to 5+ web and mobile application projects using the MERN Stack and React Native.",
      "Built responsive, cross-browser, and reusable UI components using React.js, HTML5, CSS3, React Native, Redux, and JavaScript (ES6+), translating UI/UX designs into mobile-first layouts and managing state with React Hooks.",
      "Developed and integrated REST APIs using Node.js and Express.js, and worked with MongoDB and MySQL for database management; implemented mobile features including navigation, tabs, and API integration.",
      "Debugged and optimized application performance, resolved responsiveness issues, and followed Git/GitHub workflows while collaborating in an Agile development environment to develop, test, and deploy application modules.",
    ],
    technologies: [
      "React.js",
      "React Native",
      "JavaScript (ES6+)",
      "HTML5",
      "CSS3",
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
      "Redux",
      "REST APIs",
      "Git",
      "GitHub",
    ],
    sortOrder: 1,
  },
  {
    id: 2,
    company: "Enthraltech Pvt. Ltd.",
    position: "Implementation Engineer (SQL)",
    location: "Pune",
    startDate: "Aug 2025",
    endDate: "Nov 2025",
    description:
      "Implemented and configured software solutions as per client requirements, writing optimized SQL queries, stored procedures, and performing data migration and validation.",
    highlights: [
      "Implemented and configured software solutions as per client requirements, coordinating with stakeholders to gather requirements and ensure smooth deployment and onboarding.",
      "Wrote and optimized SQL queries, joins, views, and stored procedures to extract, validate, and report business data.",
      "Performed data migration, cleansing, and validation across systems, ensuring data accuracy and integrity for client environments.",
      "Troubleshot and resolved application and database issues, and prepared technical documentation and user support guides.",
    ],
    technologies: [
      "SQL",
      "Stored Procedures",
      "Joins",
      "Data Migration",
      "Query Optimization",
    ],
    sortOrder: 2,
  },
  {
    id: 3,
    company: "Greateway Software Pvt. Ltd.",
    position: "Java Full Stack Developer Intern",
    location: "Pune",
    startDate: "Jan 2025",
    endDate: "Aug 2025",
    description:
      "Developed MVC-based Java web application modules with MySQL and REST API integration, CRUD workflows, and Postman API testing.",
    highlights: [
      "Developed web application modules using Java, Servlets, JSP, and JDBC.",
      "Built MVC-based applications, integrated MySQL databases and REST APIs, and performed debugging and application performance optimization.",
      "Implemented CRUD operations, form validation, and session-based user authentication using Servlets, JSP, and JDBC to deliver end-to-end application workflows.",
      "Tested REST APIs using Postman, fixed defects, and applied OOP principles and clean coding practices while collaborating with the team through Git and GitHub.",
    ],
    technologies: [
      "Java",
      "Servlets",
      "JSP",
      "JDBC",
      "MVC",
      "MySQL",
      "REST APIs",
      "Postman",
      "Git",
      "GitHub",
    ],
    sortOrder: 3,
  },
];

const RAW_SKILL_GROUPS: Array<{ category: string; items: string[] }> = [
  {
    category: "Frontend",
    items: [
      "JavaScript (ES6+)",
      "HTML5",
      "CSS3",
      "React.js",
      "Next.js",
      "Redux",
      "React-Query",
      "Tailwind CSS",
      "React Hooks",
      "Context API",
      "React Router",
      "Framer Motion",
      "Responsive Design",
    ],
  },
  {
    category: "Backend",
    items: [
      "Node.js",
      "Express.js",
      "Java",
      "Spring Boot",
      "REST APIs",
      "MVC Architecture",
      "CRUD Operations",
    ],
  },
  {
    category: "Databases",
    items: [
      "MySQL",
      "MongoDB",
      "Prisma ORM",
      "SQL (Joins, Views, Stored Procedures)",
    ],
  },
  {
    category: "Mobile",
    items: [
      "React Native",
      "Expo",
      "Expo Router",
      "JWT Authentication",
      "EAS Build",
      "Android APK Generation",
    ],
  },
  {
    category: "Tools & Workflow",
    items: [
      "Postman",
      "API Testing",
      "Debugging",
      "VS Code",
      "npm",
      "Git",
      "GitHub",
      "Branching & Merging",
      "Pull Requests",
    ],
  },
  {
    category: "Core Concepts",
    items: [
      "OOP",
      "DSA (Basics)",
      "Asynchronous JavaScript",
      "State Management",
      "Problem-Solving",
      "Agile Collaboration",
    ],
  },
];

export const FALLBACK_SKILLS: SkillItem[] = RAW_SKILL_GROUPS.flatMap(
  (group, groupIndex) =>
    group.items.map((name, itemIndex) => ({
      id: groupIndex * 100 + itemIndex + 1,
      name,
      category: group.category,
      sortOrder: groupIndex * 100 + itemIndex + 1,
    }))
);

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    title: "Next HRMS Website",
    slug: "next-hrms-website",
    role: "Full Stack Developer",
    category: "Full Stack",
    summary:
      "Responsive human resource management web application featuring employee profile pages, reusable frontend modules, and seamless navigation.",
    description:
      "Developed responsive HRMS web interfaces using React.js and Next.js, implementing employee profile pages, interactive UI components, and reusable frontend modules. Integrated seamless navigation, interactive animations, and responsive layouts to improve UI consistency, code maintainability, and cross-device compatibility.",
    highlights: [
      "Developed responsive HRMS web interfaces using React.js and Next.js.",
      "Implemented employee profile pages, interactive UI components, and reusable frontend modules.",
      "Integrated seamless navigation, Framer Motion animations, and responsive layouts.",
      "Improved UI consistency, code maintainability, and cross-device compatibility.",
    ],
    imageUrl: "/projects/next-hrms.webp",
    imageAlt:
      "Next HRMS Website screenshot showing employee profile and human resource management interface built with Next.js and React.js",
    githubUrl: null,
    liveUrl: "https://main.d3iak5ajf3zeht.amplifyapp.com/login",
    featured: true,
    published: true,
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    technologies: [
      { id: 1, name: "Next.js", category: "Frontend" },
      { id: 2, name: "React.js", category: "Frontend" },
      { id: 3, name: "Tailwind CSS", category: "Frontend" },
      { id: 4, name: "Framer Motion", category: "Frontend" },
      { id: 5, name: "React Router", category: "Frontend" },
      { id: 6, name: "Node.js", category: "Backend" },
      { id: 7, name: "MongoDB", category: "Databases" },
    ],
  },
  {
    id: 2,
    title: "Izzah — Fashion & Clothing Website",
    slug: "izzah-fashion-clothing-website",
    role: "Full Stack Developer",
    category: "Full Stack",
    summary:
      "Responsive fashion and clothing storefront built with React.js, Express.js REST APIs, and SQL database integration.",
    description:
      "Developed a responsive fashion and clothing website using React.js with modern UI/UX, reusable components, and interactive product layouts. Built backend APIs using Node.js and Express.js, integrated an SQL database, connected frontend and backend services, and resolved application issues.",
    highlights: [
      "Built a responsive fashion storefront with modern UI/UX and interactive product layouts.",
      "Created reusable React.js components for product browsing and storefront navigation.",
      "Developed backend REST APIs with Node.js and Express.js integrated with SQL.",
      "Connected frontend and backend services and verified endpoints using Postman.",
    ],
    imageUrl: "/projects/izzah-fashion.webp",
    imageAlt:
      "Izzah Fashion and Clothing Website screenshot showcasing responsive product layouts and e-commerce storefront UI",
    githubUrl: null,
    liveUrl: "https://izzah.shop/",
    featured: true,
    published: true,
    sortOrder: 2,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
    technologies: [
      { id: 2, name: "React.js", category: "Frontend" },
      { id: 6, name: "Node.js", category: "Backend" },
      { id: 8, name: "Express.js", category: "Backend" },
      { id: 9, name: "SQL", category: "Databases" },
      { id: 10, name: "Postman", category: "Tools" },
    ],
  },
  {
    id: 3,
    title: "Transient Pay — Passenger Mobile App",
    slug: "transient-pay-passenger-app",
    role: "React Native Developer",
    category: "Mobile",
    summary:
      "Cross-platform transit passenger mobile application featuring Home, Wallet, Ride, and Profile modules with QR entry/exit scanning.",
    description:
      "Developed a passenger mobile application using React Native and Expo with 4 key modules: Home, Wallet, Ride, and Profile. Integrated QR-based entry/exit scanning, REST APIs, distance-based fare calculation, and wallet transactions; generated Android APK builds using Expo EAS Build.",
    highlights: [
      "Built 4 core mobile modules: Home, Wallet, Ride, and Profile using React Native and Expo Router.",
      "Integrated QR-based entry/exit scanning and distance-based fare calculation.",
      "Connected wallet transactions and ride workflows to REST APIs backed by MySQL.",
      "Generated installable Android APK builds using Expo EAS Build.",
    ],
    imageUrl: "/projects/transient-pay.webp",
    imageAlt:
      "Transient Pay Passenger Mobile App screens displaying Home, Wallet, QR transit scanning, and Ride modules in React Native",
    githubUrl: null,
    liveUrl: null,
    featured: true,
    published: true,
    sortOrder: 3,
    createdAt: "2026-01-03T00:00:00.000Z",
    updatedAt: "2026-01-03T00:00:00.000Z",
    technologies: [
      { id: 11, name: "React Native", category: "Mobile" },
      { id: 12, name: "Expo", category: "Mobile" },
      { id: 13, name: "Expo Router", category: "Mobile" },
      { id: 14, name: "EAS Build", category: "Mobile" },
      { id: 15, name: "REST APIs", category: "Backend" },
      { id: 16, name: "MySQL", category: "Databases" },
    ],
  },
  {
    id: 4,
    title: "Envoici — Accounting & Bookkeeping Website",
    slug: "envoici-accounting-bookkeeping",
    role: "Frontend Developer",
    category: "Frontend",
    summary:
      "Responsive accounting and bookkeeping interface with modules for Invoicing, Expenses, Inventory, and Financial Reporting.",
    description:
      "Developed a responsive accounting and bookkeeping website using Next.js and React.js with reusable components for Invoicing, Expenses, Inventory, and Financial Reporting. Implemented interactive invoice calculations, currency selection, and VAT functionality, improving UI/UX and cross-device responsiveness.",
    highlights: [
      "Engineered reusable Next.js and React.js modules for Invoicing, Expenses, Inventory, and Financial Reporting.",
      "Implemented interactive invoice calculations, multi-currency selection, and VAT support.",
      "Enhanced UI/UX clarity and cross-device responsiveness across desktop and mobile.",
    ],
    imageUrl: "/projects/envoici.webp",
    imageAlt:
      "Envoici Accounting and Bookkeeping Website screenshot featuring invoicing, expense tracking, and VAT calculation UI",
    githubUrl: null,
    liveUrl: "https://envoici.swapnilpatil.workers.dev/",
    featured: false,
    published: true,
    sortOrder: 4,
    createdAt: "2026-01-04T00:00:00.000Z",
    updatedAt: "2026-01-04T00:00:00.000Z",
    technologies: [
      { id: 1, name: "Next.js", category: "Frontend" },
      { id: 2, name: "React.js", category: "Frontend" },
      { id: 17, name: "JavaScript", category: "Frontend" },
      { id: 18, name: "HTML5", category: "Frontend" },
      { id: 19, name: "CSS3", category: "Frontend" },
    ],
  },
  {
    id: 5,
    title: "Agora Global — IT Services Website",
    slug: "agora-global-it-services",
    role: "Frontend Developer",
    category: "Frontend",
    summary:
      "Corporate IT services website featuring reusable Services, Industries, Technology Stack, and Project Showcase sections.",
    description:
      "Developed a responsive corporate IT services website using Next.js and React.js with reusable components for Services, Industries, Technology Stack, and Project Showcase sections. Implemented interactive navigation, service cards, FAQs, and contact elements, improving UI/UX and cross-device compatibility.",
    highlights: [
      "Built reusable Next.js and React.js sections for Services, Industries, Technology Stack, and Project Showcase.",
      "Implemented interactive navigation, service cards, expandable FAQs, and contact elements.",
      "Delivered responsive layouts with clean typography and cross-device compatibility.",
    ],
    imageUrl: "/projects/agora-global.webp",
    imageAlt:
      "Agora Global IT Services Website screenshot highlighting corporate services, technology stack, and project showcase sections",
    githubUrl: null,
    liveUrl: "https://agoraglobal.it.com/",
    featured: false,
    published: true,
    sortOrder: 5,
    createdAt: "2026-01-05T00:00:00.000Z",
    updatedAt: "2026-01-05T00:00:00.000Z",
    technologies: [
      { id: 1, name: "Next.js", category: "Frontend" },
      { id: 2, name: "React.js", category: "Frontend" },
      { id: 17, name: "JavaScript", category: "Frontend" },
      { id: 18, name: "HTML5", category: "Frontend" },
      { id: 19, name: "CSS3", category: "Frontend" },
    ],
  },
];

export const EDUCATION: EducationEntry[] = [
  {
    degree: "Bachelor of Technology in Information Technology",
    institution: "G.H. Raisoni College of Engineering and Management",
    period: "2021 – 2025",
  },
];

export const CERTIFICATIONS: CertificationEntry[] = [
  {
    title: "NPTEL Certifications",
    issuer: "NPTEL",
    period: "2021–2025",
    items: [
      "Introduction to Internet of Things (IoT)",
      "Soft Skills",
      "Cloud Computing",
    ],
  },
  {
    title: "Java Programming",
    issuer: "Disha Institute",
    period: "2024",
  },
  {
    title: "Java Full Stack Development",
    issuer: "Fusion Institute, Kharadi",
    period: "2025–2026",
  },
];
