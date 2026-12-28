export interface ProfileInfo {
  name: string;
  tagline: string;
  subtitle: string;
  roleLine: string;
  location: string;
  degree: string;
  university: string;
  cgpa: string;
  graduation: string;
  email: string;
  linkedin: string;
  github: string;
  bio: string[];
}

export const PROFILE: ProfileInfo = {
  name: 'Thummala Ashish',
  tagline: 'Building Intelligent Solutions.',
  subtitle: 'Exploring Beyond Code.',
  roleLine:
    'Computer Science & Engineering Student | Software Developer | AI/ML Enthusiast',
  location: 'Hyderabad, India',
  degree: 'B.Tech in Computer Science and Engineering',
  university: 'Malla Reddy University',
  cgpa: '8.2',
  graduation: '2028',
  email: 'ashishreddy070707@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ashish-reddy-thummala-593368374/',
  github: 'https://github.com/Ashish-0712',
  bio: [
    'I am a motivated Computer Science undergraduate passionate about software development, artificial intelligence, machine learning and building real-world technology solutions.',
    'I enjoy exploring new technologies, developing practical applications and improving my problem-solving skills.',
  ],
};

export type SkillCategory =
  | 'Programming'
  | 'Web Development'
  | 'Tools'
  | 'Libraries'
  | 'Concepts';

export interface SkillNode {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  color: string;
  ringIndex: number;
  orbitAngle: number;
  size: number;
  hasRing?: boolean;
}

export const SKILL_CATEGORIES: Array<{
  key: SkillCategory;
  color: string;
  orbitRadius: number;
  orbitSpeed: number;
  tiltX: number;
  tiltZ: number;
}> = [
  {
    key: 'Programming',
    color: '#38bdf8',
    orbitRadius: 4.2,
    orbitSpeed: 0.24,
    tiltX: 0.14,
    tiltZ: -0.06,
  },
  {
    key: 'Web Development',
    color: '#60a5fa',
    orbitRadius: 6.4,
    orbitSpeed: 0.18,
    tiltX: -0.1,
    tiltZ: 0.08,
  },
  {
    key: 'Libraries',
    color: '#22d3ee',
    orbitRadius: 8.3,
    orbitSpeed: 0.15,
    tiltX: 0.18,
    tiltZ: 0.04,
  },
  {
    key: 'Tools',
    color: '#818cf8',
    orbitRadius: 10.6,
    orbitSpeed: 0.11,
    tiltX: -0.08,
    tiltZ: -0.1,
  },
  {
    key: 'Concepts',
    color: '#a78bfa',
    orbitRadius: 13.0,
    orbitSpeed: 0.08,
    tiltX: 0.11,
    tiltZ: 0.07,
  },
];

const RAW_SKILLS: Array<{
  name: string;
  category: SkillCategory;
  description: string;
  hasRing?: boolean;
}> = [
  // Programming
  {
    name: 'Java',
    category: 'Programming',
    description:
      'Strongly typed object-oriented language used for core software engineering, data structures, and algorithmic problem-solving.',
    hasRing: true,
  },
  {
    name: 'Python',
    category: 'Programming',
    description:
      'Primary language for machine learning pipelines, exploratory data analysis, scripting, and Flask web backends.',
    hasRing: true,
  },
  {
    name: 'C',
    category: 'Programming',
    description:
      'Foundational procedural language for low-level memory concepts, pointers, and systems-level logic.',
  },
  {
    name: 'SQL',
    category: 'Programming',
    description:
      'Declarative query language for aggregating, filtering, joining, and analysing structured relational datasets.',
  },
  {
    name: 'MySQL',
    category: 'Programming',
    description:
      'Relational database management system used to persist application schemas, records, and structured queries.',
  },

  // Web Development
  {
    name: 'HTML',
    category: 'Web Development',
    description:
      'Semantic markup backbone for accessible, structured, and SEO-friendly web interfaces.',
  },
  {
    name: 'CSS',
    category: 'Web Development',
    description:
      'Modern layout, typography, animation, and responsive styling across desktop and mobile screens.',
  },
  {
    name: 'Bootstrap',
    category: 'Web Development',
    description:
      'Responsive grid and component toolkit for building clean, mobile-first layouts quickly.',
  },
  {
    name: 'JavaScript',
    category: 'Web Development',
    description:
      'Interactive client-side scripting language powering DOM logic, asynchronous requests, and dynamic interfaces.',
    hasRing: true,
  },
  {
    name: 'REST APIs',
    category: 'Web Development',
    description:
      'Stateless HTTP interface architecture connecting front-end applications with backend data and prediction services.',
  },
  {
    name: 'Flask',
    category: 'Web Development',
    description:
      'Lightweight Python web framework used to deploy ML models and serve full-stack web applications.',
  },

  // Libraries
  {
    name: 'NumPy',
    category: 'Libraries',
    description:
      'High-performance numerical computing library providing multidimensional arrays and vectorized math operations.',
  },
  {
    name: 'Pandas',
    category: 'Libraries',
    description:
      'Data manipulation and analysis toolkit for cleaning, transforming, and exploring tabular datasets.',
    hasRing: true,
  },
  {
    name: 'Matplotlib',
    category: 'Libraries',
    description:
      'Foundational Python plotting library for statistical charts, distributions, and analytical visualisations.',
  },

  // Tools
  {
    name: 'Git',
    category: 'Tools',
    description:
      'Distributed version control system for branching, tracking changes, and maintaining clean commit history.',
  },
  {
    name: 'GitHub',
    category: 'Tools',
    description:
      'Collaborative code hosting platform showcasing projects, documentation, and iterative development.',
  },
  {
    name: 'VS Code',
    category: 'Tools',
    description:
      'Primary lightweight editor for web development, Python notebooks, debugging, and extensions.',
  },
  {
    name: 'IntelliJ IDEA',
    category: 'Tools',
    description:
      'Feature-rich Java IDE supporting refactoring, debugging, and structured OOP/DSA development.',
  },
  {
    name: 'Jupyter Notebook',
    category: 'Tools',
    description:
      'Interactive computational environment for iterative data exploration, model experiments, and visual notes.',
  },
  {
    name: 'Power BI',
    category: 'Tools',
    description:
      'Business intelligence platform used to build interactive dashboards tracking KPIs, revenue, and customer trends.',
    hasRing: true,
  },
  {
    name: 'Google Colab',
    category: 'Tools',
    description:
      'Cloud-hosted notebook runtime for training and comparing machine learning models smoothly.',
  },
  {
    name: 'Microsoft Excel',
    category: 'Tools',
    description:
      'Spreadsheet workbench for quick dataset inspection, formulas, pivot tables, and structured reporting.',
  },

  // Concepts
  {
    name: 'Data Structures & Algorithms',
    category: 'Concepts',
    description:
      'Core problem-solving foundations spanning arrays, strings, linked lists, stacks, queues, searching, and sorting.',
    hasRing: true,
  },
  {
    name: 'Object-Oriented Programming',
    category: 'Concepts',
    description:
      'Software design paradigm centred on encapsulation, inheritance, polymorphism, and abstraction.',
  },
  {
    name: 'DBMS',
    category: 'Concepts',
    description:
      'Principles of relational modeling, normalization, transactions, indexing, and data integrity.',
  },
  {
    name: 'Operating Systems',
    category: 'Concepts',
    description:
      'Process scheduling, memory management, concurrency, deadlocks, and file system fundamentals.',
  },
  {
    name: 'Computer Networks',
    category: 'Concepts',
    description:
      'Layered protocol architecture covering TCP/IP, HTTP, DNS, routing, and client-server communication.',
  },
  {
    name: 'Machine Learning',
    category: 'Concepts',
    description:
      'Supervised and predictive modeling including Logistic Regression, SVM, KNN, Random Forest, and evaluation.',
    hasRing: true,
  },
  {
    name: 'Deep Learning',
    category: 'Concepts',
    description:
      'Neural network architectures and representation learning for vision and complex pattern recognition.',
  },
];

export const SKILLS: SkillNode[] = SKILL_CATEGORIES.flatMap(
  (cat, ringIndex) => {
    const items = RAW_SKILLS.filter((s) => s.category === cat.key);
    return items.map((item, idx) => ({
      id: item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: item.name,
      category: item.category,
      description: item.description,
      color: cat.color,
      ringIndex,
      orbitAngle: (idx / items.length) * Math.PI * 2 + ringIndex * 0.65,
      size: item.hasRing ? 0.54 : 0.42 + (idx % 3) * 0.04,
      hasRing: item.hasRing,
    }));
  },
);

export interface ProjectItem {
  id: 'heart' | 'ecommerce' | 'workspace';
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlight?: string;
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  accentColor: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'heart',
    index: '01',
    title: 'Heart Disease Prediction & Lifestyle Guidance',
    subtitle: 'Machine Learning Healthcare Application',
    description:
      'Developed a machine learning-based heart disease prediction application comparing Logistic Regression, SVM, KNN and Random Forest. Achieved 92% accuracy using Logistic Regression and deployed a Flask web application with chatbot-based lifestyle guidance.',
    highlight: '92% accuracy · Logistic Regression',
    technologies: [
      'Python',
      'Flask',
      'NumPy',
      'Pandas',
      'Matplotlib',
      'Seaborn',
      'Scikit-learn',
      'HTML',
      'CSS',
      'JavaScript',
    ],
    githubUrl:
      'https://github.com/Ashish-0712/Heart-Disease-Prediction-Lifestyle-Guidance',
    accentColor: '#22d3ee',
  },
  {
    id: 'ecommerce',
    index: '02',
    title: 'Indian E-Commerce Analytics',
    subtitle: 'Sales, Customer & KPI Intelligence',
    description:
      'Analysed Indian e-commerce data to identify sales trends, customer behaviours, revenue patterns and key KPIs through data cleaning, exploratory data analysis and interactive dashboards.',
    highlight: 'EDA · Interactive Dashboards',
    technologies: [
      'Python',
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Seaborn',
      'Power BI',
      'SQL',
    ],
    githubUrl:
      'https://github.com/Ashish-0712/-E-commerce-Analytics-Project',
    accentColor: '#60a5fa',
  },
  {
    id: 'workspace',
    index: '03',
    title: 'Personal Portfolio Website',
    subtitle: 'Responsive Full-Stack Showcase',
    description:
      'Designed and developed a responsive personal portfolio showcasing projects, technical skills, certifications and achievements.',
    highlight: 'Full-Stack · Responsive UI',
    technologies: ['HTML', 'CSS', 'JavaScript', 'MySQL', 'Flask'],
    accentColor: '#a78bfa',
  },
];

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: 'Internship' | 'Training';
  points: string[];
  accentColor: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'tao-digital',
    role: 'AI Image Annotation Intern',
    organization: 'TAO Digital',
    period: 'June 2025 – July 2025',
    type: 'Internship',
    accentColor: '#22d3ee',
    points: [
      'Performed image annotation and data labeling using bounding boxes, labels and classification techniques.',
      'Worked with AI, Machine Learning and Computer Vision projects.',
      'Reviewed and corrected annotations for accuracy and consistency.',
      'Gained experience in data preprocessing and dataset management.',
    ],
  },
  {
    id: 'bytexl',
    role: 'Java Programming & DSA Training',
    organization: 'ByteXL',
    period: 'June 2026 – August 2026',
    type: 'Training',
    accentColor: '#818cf8',
    points: [
      'Core Java and OOP.',
      'Data Structures and Algorithms.',
      'Arrays, strings, linked lists, stacks and queues.',
      'Searching, sorting and problem-solving.',
    ],
  },
];

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  score: string;
}

export const EDUCATION: EducationItem[] = [
  {
    id: 'mru',
    institution: 'Malla Reddy University',
    program: 'B.Tech – Computer Science and Engineering',
    period: '2024–2028',
    score: 'CGPA: 8.2',
  },
  {
    id: 'intermediate',
    institution: 'Intermediate (MPC)',
    program: 'Mathematics, Physics & Chemistry',
    period: '2022–2024',
    score: '95.6%',
  },
  {
    id: 'secondary',
    institution: 'Secondary School',
    program: 'Secondary School Certificate',
    period: '2021–2022',
    score: '9.7 CGPA',
  },
];

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  domain: string;
}

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'nptel-java-os',
    title: 'Java Programming and Operating System',
    issuer: 'NPTEL',
    domain: 'Core Systems',
  },
  {
    id: 'codechef-sql',
    title: 'SQL Practice Queries',
    issuer: 'CodeChef',
    domain: 'Databases',
  },
  {
    id: 'codechef-js',
    title: 'JavaScript Practice',
    issuer: 'CodeChef',
    domain: 'Web Development',
  },
  {
    id: 'codechef-html-css',
    title: 'HTML/CSS Projects',
    issuer: 'CodeChef',
    domain: 'Web Development',
  },
  {
    id: 'accenture-dpv',
    title: 'Data Processing and Visualisation',
    issuer: 'Accenture | NASSCOM FutureSkills Prime',
    domain: 'Data Analytics',
  },
  {
    id: 'accenture-eda',
    title: 'Exploratory Data Analysis',
    issuer: 'Accenture | NASSCOM FutureSkills Prime',
    domain: 'Data Analytics',
  },
  {
    id: 'accenture-acquiring',
    title: 'Acquiring Data',
    issuer: 'Accenture | NASSCOM FutureSkills Prime',
    domain: 'Data Engineering',
  },
];
