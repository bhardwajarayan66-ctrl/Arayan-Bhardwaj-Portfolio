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
  'I am a B.Tech Computer Science Engineering student at Birla Institute of Technology, Mesra, Jaipur Campus (currently in my 5th semester, expected graduation May 2028).',
  'My core focus lies in Python, exploratory data analysis, business intelligence, and AI-driven risk profiling. I am seeking data analyst internships and entry-level roles to turn complex data into clear business recommendations.',
  'Alongside technical development and analytics, I bring practical experience in copywriting, scriptwriting, teamwork, and clear stakeholder communication.',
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
    period: 'Aug 2025 – Oct 2025',
    type: 'Internship',
    highlights: [
      "Wrote copy for 3 campaigns supporting the foundation's awareness and fundraising initiatives, meeting every assigned deadline.",
      'Supported fundraising communication and audience engagement activities; the campaigns reached around 100 people.',
      'Took part in team brainstorming sessions to sharpen communication strategy.',
      'Selected for the role through Internshala on the strength of my communication skills.',
    ],
  },
  {
    role: 'Content Writer (Freelance)',
    organization: 'Aditya Raj Kashyap',
    period: '2025 (1 month)',
    type: 'Freelance',
    highlights: [
      "Wrote 2 scripts for a digital creator's channel, tailored to online audiences.",
      "Analysed the creator's video data on views, hours watched and audience-interest topics, identifying motivational videos as the most watched.",
      'Delivered the findings to the creator to guide future video planning and align content with audience interests.',
    ],
  },
];

export const VIRTUAL_EXPERIENCES = [
  {
    role: 'GenAI-Powered Data Analytics Job Simulation',
    organization: 'Tata Group via Forage',
    period: 'May 2026',
    type: 'Virtual Experience',
    highlights: [
      'Performed exploratory data analysis and customer risk profiling on collections data.',
      'Worked on predicting delinquency trends using AI-based approaches.',
      'Developed a business report and data storytelling approach to support collections decision-making.',
    ],
  },
  {
    role: 'Technology Job Simulation',
    organization: 'Detollite',
    period: 'June 2025 – July 2025',
    type: 'Virtual Experience',
    highlights: [
      'Worked through simulated business and technical problems involving analytical thinking and workflow management.',
      'Practised teamwork and communication on simulated projects.',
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
      'A full-stack sales analytics dashboard that loads CSV or Excel files, cleans data, and calculates revenue, profit, average order value, and growth KPIs with period filters.',
    features: [
      'Monthly & year-over-year trend analysis',
      'RFM customer segmentation & co-purchase pairs',
      'Z-score anomaly detection',
      'Linear-trend revenue forecast with seasonal adjustment',
      'Tested on 2,800+ synthetic records',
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
      'An interactive dashboard running on simulated price data with technical indicators, pattern detection, 3 simulated forecasting models, and strategy backtesting.',
    features: [
      'Candlestick & line charts (SMA, EMA, Bollinger Bands, RSI)',
      'Candlestick pattern detection & 3 forecasting models',
      'Backtesting simulator (7 KPIs incl. ROI, win rate & max drawdown)',
      'Virtual trading terminal starting with $10,000',
    ],
    technologies: ['JavaScript', 'Chart.js', 'HTML/CSS'],
    githubUrl: 'https://github.com/bhardwajarayan66-ctrl/stock-market-dashboard',
    hasDedicatedRepo: true,
  },
  {
    id: 'intelligent-waste-segregation',
    title: 'Intelligent Waste Segregation using Deep Learning',
    category: 'Computer Vision · Capstone (Team of 2)',
    status: 'Early-Stage Research & Planning',
    illustration: 'vision',
    description:
      'An early-stage computer vision capstone project planned to classify waste into 7 categories using transfer learning on the TrashNet and TACO datasets.',
    features: [
      '7-class classification (biodegradable, recyclable, plastic, metal, glass, paper, e-waste)',
      'Transfer learning study with MobileNetV3 & EfficientNet',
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
    degree: 'B.Tech, Computer Science Engineering',
    institution: 'Birla Institute of Technology Mesra, Jaipur Campus',
    period: '2024 – May 2028 (Expected)',
    score: 'Currently in 5th semester (3rd year) · CGPA 6.32 after 4 semesters',
  },
  {
    degree: 'Senior Secondary (Class 12)',
    institution: 'CBSE',
    period: '2024',
    score: '75.6%',
  },
  {
    degree: 'Secondary (Class 10)',
    institution: 'CBSE',
    period: '2022',
    score: '88.6%',
  },
];

export const CERTIFICATIONS = [
  {
    title: 'GenAI-Powered Data Analytics Job Simulation',
    issuer: 'Tata Group via Forage',
    date: 'May 2026',
  },
  {
    title: 'The Complete Digital Marketing Course (12 Courses in 1)',
    issuer: 'Udemy · 22.5 hours',
    date: 'May 2025',
  },
  {
    title: 'Programming for Everybody (Getting Started with Python)',
    issuer: 'University of Michigan via Coursera',
    date: 'May 2025',
  },
];

export const LANGUAGES = ['English', 'Hindi'];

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
