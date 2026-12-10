import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail =
    process.env.ADMIN_EMAIL || "shrutikshirsagar05@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeNow!123";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      passwordHash,
    },
  });

  // Seed Experience (idempotent reset & recreate to match exact resume entries)
  await prisma.experience.deleteMany();
  await prisma.experience.createMany({
    data: [
      {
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
    ],
  });

  // Seed Skills across the 6 resume categories
  await prisma.skill.deleteMany();
  const skillGroups: Array<{ category: string; items: string[] }> = [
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

  const skillRecords = skillGroups.flatMap((group, gIdx) =>
    group.items.map((name, idx) => ({
      name,
      category: group.category,
      sortOrder: gIdx * 100 + idx + 1,
    }))
  );

  await prisma.skill.createMany({ data: skillRecords });

  // Seed 5 resume projects
  const projectsSeed = [
    {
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
      githubUrl: null,
      liveUrl: "https://main.d3iak5ajf3zeht.amplifyapp.com/login",
      featured: true,
      published: true,
      sortOrder: 1,
      techNames: [
        { name: "Next.js", category: "Frontend" },
        { name: "React.js", category: "Frontend" },
        { name: "Tailwind CSS", category: "Frontend" },
        { name: "Framer Motion", category: "Frontend" },
        { name: "React Router", category: "Frontend" },
        { name: "Node.js", category: "Backend" },
        { name: "MongoDB", category: "Databases" },
      ],
    },
    {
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
      githubUrl: null,
      liveUrl: "https://izzah.shop/",
      featured: true,
      published: true,
      sortOrder: 2,
      techNames: [
        { name: "React.js", category: "Frontend" },
        { name: "Node.js", category: "Backend" },
        { name: "Express.js", category: "Backend" },
        { name: "SQL", category: "Databases" },
        { name: "Postman", category: "Tools" },
      ],
    },
    {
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
      githubUrl: null,
      liveUrl: null,
      featured: true,
      published: true,
      sortOrder: 3,
      techNames: [
        { name: "React Native", category: "Mobile" },
        { name: "Expo", category: "Mobile" },
        { name: "Expo Router", category: "Mobile" },
        { name: "EAS Build", category: "Mobile" },
        { name: "REST APIs", category: "Backend" },
        { name: "MySQL", category: "Databases" },
      ],
    },
    {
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
      githubUrl: null,
      liveUrl: "https://envoici.swapnilpatil.workers.dev/",
      featured: false,
      published: true,
      sortOrder: 4,
      techNames: [
        { name: "Next.js", category: "Frontend" },
        { name: "React.js", category: "Frontend" },
        { name: "JavaScript", category: "Frontend" },
        { name: "HTML5", category: "Frontend" },
        { name: "CSS3", category: "Frontend" },
      ],
    },
    {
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
      githubUrl: null,
      liveUrl: "https://agoraglobal.it.com/",
      featured: false,
      published: true,
      sortOrder: 5,
      techNames: [
        { name: "Next.js", category: "Frontend" },
        { name: "React.js", category: "Frontend" },
        { name: "JavaScript", category: "Frontend" },
        { name: "HTML5", category: "Frontend" },
        { name: "CSS3", category: "Frontend" },
      ],
    },
  ];

  await prisma.projectTechnology.deleteMany();
  await prisma.project.deleteMany();

  for (const proj of projectsSeed) {
    const { techNames, ...projectData } = proj;
    const createdProject = await prisma.project.create({
      data: projectData,
    });

    for (const tech of techNames) {
      const technology = await prisma.technology.upsert({
        where: { name: tech.name },
        update: { category: tech.category },
        create: { name: tech.name, category: tech.category },
      });

      await prisma.projectTechnology.create({
        data: {
          projectId: createdProject.id,
          technologyId: technology.id,
        },
      });
    }
  }

  console.log("Database seeded successfully with Shruti Kshirsagar portfolio data.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
