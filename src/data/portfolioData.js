export const PROFILE = {
  name: 'Arayan Bhardwaj',
  initials: 'AB',
  role: 'Data Analyst | Business Analytics Enthusiast | Developer',
  headline: "Hi, I'm Arayan Bhardwaj.",
  intro:
    'I turn data into meaningful insights and transform complex information into actionable business decisions. I enjoy working with analytics, building interactive dashboards and solving real-world problems through technology.',
  location: 'Aligarh, India',
  fullLocation: 'Aligarh, Uttar Pradesh, India',
  email: 'bhardwajarayan66@gmail.com',
  github: 'https://github.com/bhardwajarayan66-ctrl',
  cvPath: '/resume.pdf',
  cvDownloadName: 'Arayan_Bhardwaj_CV.pdf',
};

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const ABOUT_PARAGRAPHS = [
  'I am a B.Tech Computer Science Engineering student at Birla Institute of Technology, Mesra, Jaipur Campus, graduating in May 2028.',
  'My core focus lies in data analytics, business intelligence, exploratory data analysis, Python programming, and AI-driven applications. I enjoy analysing patterns, identifying trends, and converting raw data into clear, useful business recommendations.',
  'Alongside technical development and analytics, I bring practical experience in copywriting, content creation, teamwork, and clear stakeholder communication.',
];

export const ABOUT_FOCUS_AREAS = [
  {
    index: '01',
    title: 'Data Analytics & BI',
    description: 'Turning structured CSV/Excel datasets into KPIs, cohort views, and executive business insights.',
  },
  {
    index: '02',
    title: 'Exploratory Data Analysis',
    description: 'Uncovering anomalies, customer segments, and behavioral patterns with Python and statistical checks.',
  },
  {
    index: '03',
    title: 'Interactive Dashboards',
    description: 'Building full-stack analytical web interfaces with React, Node.js, Recharts, and Chart.js.',
  },
  {
    index: '04',
    title: 'Communication & Storytelling',
    description: 'Translating quantitative findings and campaign goals into crisp, persuasive narratives.',
  },
];

export const EXPERIENCES = [
  {
    role: 'Copywriting Intern',
    organization: 'InAmigos Foundation',
    period: 'August 2025 – October 2025',
    type: 'Internship',
    highlights: [
      'Wrote copy for three awareness and fundraising campaigns.',
      'Supported fundraising communication and audience engagement.',
      'Campaigns reached approximately 100 people.',
      'Participated in team brainstorming and communication strategy.',
    ],
  },
  {
    role: 'Freelance Content Writer',
    organization: 'Aditya Raj Kashyap',
    period: '2025',
    type: 'Freelance',
    highlights: [
      'Wrote two scripts for a digital creator.',
      'Analysed video views, watch hours and audience interests.',
      'Identified motivational videos as the most-watched content category.',
      'Shared findings to support future content planning.',
    ],
  },
];

export const PROJECTS = [
  {
    id: 'sales-pattern-intelligence',
    title: 'Sales Pattern Intelligence Dashboard',
    category: 'Full-Stack Analytics',
    status: 'Completed',
    illustration: 'sales',
    description:
      'A full-stack sales analytics dashboard that processes CSV and Excel data and calculates revenue, profit, average order value and growth KPIs.',
    features: [
      'Monthly and yearly sales trends',
      'RFM customer segmentation',
      'Z-score anomaly detection',
      'Product co-purchase analysis',
      'Revenue forecasting',
      'Interactive analytics and filters',
    ],
    technologies: ['React', 'Node.js', 'Express', 'Recharts'],
    githubUrl: 'https://github.com/bhardwajarayan66-ctrl/sales-pattern-intelligence-dashboard',
    hasDedicatedRepo: true,
  },
  {
    id: 'stock-market-predictor',
    title: 'Stock Market Predictor Dashboard',
    category: 'Financial Visualization',
    status: 'Completed',
    illustration: 'market',
    description:
      'An interactive stock market dashboard using simulated price data, technical indicators and simulated forecasting models.',
    features: [
      'Candlestick and line charts',
      'SMA and EMA indicators',
      'Bollinger Bands and RSI',
      'Candlestick pattern detection',
      'Backtesting simulator',
      'Virtual trading terminal',
    ],
    technologies: ['JavaScript', 'Chart.js', 'HTML', 'CSS'],
    githubUrl: 'https://github.com/bhardwajarayan66-ctrl/stock-market-dashboard',
    hasDedicatedRepo: true,
  },
  {
    id: 'intelligent-waste-segregation',
    title: 'Intelligent Waste Segregation Using Deep Learning',
    category: 'Computer Vision',
    status: 'Early-Stage Research & Planning',
    illustration: 'vision',
    description:
      'An early-stage computer vision capstone project designed to classify waste into seven categories using transfer learning.',
    features: [
      'MobileNetV3 and EfficientNet architecture study',
      'TrashNet and TACO dataset evaluation',
      'Raspberry Pi / Jetson Nano edge deployment plan',
      'Streamlit monitoring dashboard design',
    ],
    technologies: ['Python', 'PyTorch / TensorFlow', 'OpenCV', 'Streamlit'],
    githubUrl: 'https://github.com/bhardwajarayan66-ctrl',
    hasDedicatedRepo: false,
  },
];

export const SKILL_CATEGORIES = [
  {
    id: 'programming',
    title: 'Programming and Development',
    description: 'Core languages, web frameworks, and version control workflows used to build analytical tools.',
    skills: [
      'Python',
      'JavaScript',
      'React',
      'Node.js',
      'Express',
      'HTML',
      'CSS',
      'Tailwind CSS',
      'Git',
      'GitHub',
    ],
  },
  {
    id: 'analytics',
    title: 'Data Analytics',
    description: 'Analytical methodologies for extracting patterns, customer segments, and business recommendations.',
    skills: [
      'Exploratory Data Analysis',
      'Customer Risk Profiling',
      'RFM Segmentation',
      'Trend Analysis',
      'Anomaly Detection',
      'Data Storytelling',
      'Business Reporting',
    ],
  },
  {
    id: 'visualization',
    title: 'Visualization',
    description: 'Interactive charting libraries for presenting KPIs, trends, and technical indicators.',
    skills: ['Chart.js', 'Recharts'],
  },
  {
    id: 'writing',
    title: 'Writing and Marketing',
    description: 'Structured content strategy, audience engagement, and persuasive communication.',
    skills: ['Copywriting', 'Scriptwriting', 'Content Creation', 'Digital Marketing'],
  },
];

export const EDUCATION = [
  {
    degree: 'B.Tech Computer Science Engineering',
    institution: 'Birla Institute of Technology, Mesra — Jaipur Campus',
    period: '2024 – May 2028 (Expected)',
    score: 'Ongoing Undergraduate Program',
  },
  {
    degree: 'Class 12 (Senior Secondary)',
    institution: 'CBSE Board',
    period: '2024',
    score: '75.6%',
  },
  {
    degree: 'Class 10 (Secondary)',
    institution: 'CBSE Board',
    period: '2022',
    score: '88.6%',
  },
];

export const CERTIFICATIONS = [
  {
    title: 'GenAI-Powered Data Analytics Job Simulation',
    issuer: 'Tata Group via Forage',
  },
  {
    title: 'The Complete Digital Marketing Course',
    issuer: 'Udemy',
  },
  {
    title: 'Programming for Everybody (Getting Started with Python)',
    issuer: 'University of Michigan via Coursera',
  },
];

export const LEADERSHIP = [
  {
    role: 'Captain, BIT Mesra Tug of War Team',
    detail: 'Led 10 members to 3 gold medals and 1 silver medal over three years.',
  },
  {
    role: 'Member, Student Alumni Relationship Cell',
    detail: 'Supporting alumni engagement initiatives and student-alumni coordination.',
  },
  {
    role: 'Senior Coordinator, Sports Committee',
    detail: 'Organizing and coordinating campus sports events and team logistics.',
  },
];

export const TIME_SLOTS = [
  '10:00 AM – 10:30 AM',
  '11:00 AM – 11:30 AM',
  '12:00 PM – 12:30 PM',
  '2:00 PM – 2:30 PM',
  '3:00 PM – 3:30 PM',
  '4:00 PM – 4:30 PM',
  '5:00 PM – 5:30 PM',
];

export const MEETING_PURPOSES = [
  'Internship / Job Opportunity',
  'Data Analytics Collaboration',
  'Project Discussion',
  'Freelance / Content Inquiry',
  'General Networking',
];
