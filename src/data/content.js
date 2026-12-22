// All site text lives here. Edit this file to update the portfolio.

export const profile = {
  firstName: 'Shiv',
  lastName: 'Chavda',
  role: 'Software engineer and full stack developer',
  intro:
    'I specialize in cross-platform mobile architectures, robust backend systems, and crafting unapologetically fast digital experiences.',
  // Set to something like 'Open to work' to show a badge in the hero. Empty hides it.
  availability: '',
  email: 'shivchavda11@gmail.com',
  phone: '+91 93279 00836',
  githubUser: 'Shiv-Chavda',
  github: 'https://github.com/Shiv-Chavda',
  linkedin: 'https://linkedin.com/in/shivchavda',
  resume: 'https://drive.google.com/file/d/1WAcOfxvWUs_0BnS8Rdk575KxqzjpkwN6/view?usp=sharing',
  formEndpoint: 'https://formspree.io/f/mwvwjnvr',
};

export const about = [
  'I am a passionate software developer with a B.Tech in Computer Science and Engineering from IIIT Vadodara (2022–2026). My journey in tech is driven by an obsession with building scalable architectures, integrating AI intelligently, and creating butter-smooth real-time systems.',
  'I specialize in cross-platform mobile development using Flutter, backend development using Node.js and Postgres, and I thrive on optimizing state management. Whether I am tinkering with graph databases or weaving LLM capabilities into apps, I aim to deliver top-notch interactive user experiences.',
];

export const highlights = [
  { value: '2', label: 'Flutter developer internships' },
  { value: '100+', label: 'users on real-time chat in Urban Streets' },
  { value: '100+', label: 'production issues resolved' },
];

export const experience = [
  {
    title: 'B.Tech in Computer Science and Engineering',
    org: 'Indian Institute of Information Technology, Vadodara (Gandhinagar, Gujarat)',
    period: 'Dec 2022 – May 2026',
    color: 'yellow',
    points: ['CGPA 7.13 out of 10'],
  },
  {
    title: 'Flutter developer intern',
    org: 'Debound, remote',
    period: 'Dec 2025 – Apr 2026',
    color: 'cyan',
    points: [
      'Developed multiple admin and management modules for the Rodic Infra Management platform, a large-scale construction management system used by government infrastructure agencies across India.',
      'Implemented core modules including finance management, bill verification workflows, project creation, and closure systems.',
      'Designed multi-level approval workflows for contractor bill verification, enabling structured review cycles.',
      'Collaborated with the engineering team to extend the Flutter-based web platform with reusable UI components.',
    ],
  },
  {
    title: 'Flutter developer intern',
    org: 'Etycia Global Private Limited, remote',
    period: 'May 2025 – Jul 2025',
    color: 'magenta',
    points: [
      'Developed two cross-platform mobile apps using Flutter and Dart with a Node.js and PostgreSQL backend, optimizing state management.',
      'Engineered Urban Streets, a community-driven platform supporting real-time chat for 100+ users via WebSockets.',
      'Designed and maintained backend services using Node.js, PostgreSQL, and Redis caching. Improved data consistency and resolved 100+ production issues.',
      'Collaborated within a 4-member team to design APIs and integrate 50+ REST APIs, significantly reducing application crash rates.',
    ],
  },
];

export const projects = [
  {
    slug: 'citybrain',
    title: 'CityBrain',
    tagline: 'Smart city decision support that simulates road failures',
    tech: ['Flutter', 'Node.js', 'FastAPI', 'Neo4j', 'PostGIS', 'Qdrant', 'RAG'],
    summary:
      'An end-to-end smart city decision-support platform simulating road failures and urban infrastructure impact.',
    points: [
      'Implemented hop-based failure propagation using Neo4j.',
      'Built spatial analysis pipelines with PostGIS.',
      'Integrated AI-powered RAG with Qdrant to semantically query urban planning regulations from PDFs.',
    ],
    github: 'https://github.com/Shiv-Chavda/citybrain',
    live: 'https://citybrain-frontend.vercel.app',
  },
  {
    slug: 'ytmate',
    title: 'YtMate',
    tagline: 'Chat with any YouTube video in plain language',
    tech: ['React', 'FastAPI', 'LangChain', 'ChromaDB', 'RAG'],
    summary:
      'A full-stack, AI-powered chat application for asking questions about YouTube video content, using a retrieval-augmented generation (RAG) pipeline to give context-aware answers.',
    points: [
      'Engineered a FastAPI backend that handles transcript processing, semantic text chunking and vector embedding storage in ChromaDB for efficient similarity search.',
      'Integrated Google’s Gemini LLM with a LangChain-orchestrated pipeline to generate accurate, hallucination-free responses from retrieved video context.',
      'Improved information retrieval speed by over 90% compared to manual viewing.',
    ],
    github: 'https://github.com/Shiv-Chavda/YtMate',
    live: 'https://ytmate-ai.vercel.app',
  },
  {
    slug: 'doodleit',
    title: 'DoodleIt',
    tagline: 'Real-time multiplayer drawing game',
    tech: ['Flutter', 'Node.js', 'Socket.IO', 'MongoDB'],
    summary:
      'A real-time distributed multiplayer system in Flutter and Node.js using WebSockets for 8+ concurrent players.',
    points: [
      'Configured custom rooms, dynamic leaderboards and JWT-based authentication.',
      'Optimized data flows, reducing server response latency by 40%.',
    ],
    github: 'https://github.com/Shiv-Chavda/DoodleIt',
  },
  {
    slug: 'jarvis',
    title: 'Jarvis',
    tagline: 'Voice, text and image AI assistant',
    tech: ['Flutter', 'DeepSeek', 'Gemini', 'TTS/STT', 'Firebase'],
    summary:
      'A modular AI-driven virtual assistant integrating speech recognition, text processing and LLM APIs for sub-second responses.',
    points: [
      'Enabled multimodal inputs (voice, text and image generation) with 90% speech recognition accuracy.',
      'Optimized the UI, reducing interaction latency by 25%.',
    ],
    github: 'https://github.com/Shiv-Chavda/Jarvis',
  },
  {
    slug: 'movies',
    title: 'Movie recommender',
    tagline: 'Collaborative filtering recommendation engine',
    tech: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Jupyter Notebook'],
    summary: 'A movie recommendation engine using collaborative filtering techniques in Python.',
    points: [
      'Trained and serialized a machine learning model (model.pkl) on a curated dataset to generate personalized suggestions.',
      'Used Pandas and NumPy for efficient data preprocessing and feature engineering pipelines.',
    ],
    github: 'https://github.com/Shiv-Chavda/Movie-Recommendation-System',
  },
];

export const skills = [
  { group: 'Languages', color: 'magenta', items: ['C', 'C++', 'Dart', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'HTML', 'CSS'] },
  { group: 'Frameworks', color: 'cyan', items: ['Flutter', 'Node.js', 'Express.js', 'React.js', 'FastAPI', 'Tailwind CSS'] },
  { group: 'Databases', color: 'yellow', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Firebase', 'Supabase', 'Neo4j', 'PostGIS', 'Qdrant'] },
  { group: 'Tools and more', color: 'violet', items: ['Git and GitHub', 'Docker', 'Socket.IO and WebSockets', 'JWT', 'Postman', 'Apidog', 'Linux', 'REST APIs', 'RAG', 'Prometheus', 'Grafana', 'Slack', 'Jira'] },
];

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];
