// All site text lives here. Edit this file to update the portfolio.

export const profile = {
  email: 'shivchavda11@gmail.com',
  phone: '+91 93279 00836',
  githubUser: 'Shiv-Chavda',
  github: 'https://github.com/Shiv-Chavda',
  linkedin: 'https://linkedin.com/in/shivchavda',
  resume: 'https://drive.google.com/file/d/1WAcOfxvWUs_0BnS8Rdk575KxqzjpkwN6/view?usp=sharing',
  formEndpoint: 'https://formspree.io/f/mwvwjnvr',
};

export const about = [
  'I’m Shiv, a software engineer from Gujarat. I studied computer science at IIIT Vadodara and graduated in May 2026.',
  'I like problems you can see on screen. How fast can a line drawn on one phone reach seven others? If one road closes in Ahmedabad, which hospitals might feel it first?',
  'I build the apps in Flutter and the services behind them in Node.js and Python. Away from the keyboard, I’m usually watching a movie or catching up on One Piece.',
];

export const highlights = [
  { value: '02', label: 'Flutter internships' },
  { value: '50+', label: 'APIs integrated' },
  { value: '100+', label: 'Chat users' },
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
    flow: ['Flutter map', 'Node.js', 'FastAPI', 'Neo4j + PostGIS'],
    title: 'CityBrain',
    tagline: 'Smart city decision support that simulates road failures',
    tech: ['Flutter', 'Node.js', 'FastAPI', 'Neo4j', 'PostGIS', 'Qdrant', 'RAG'],
    summary:
      'Pick a road in Ahmedabad and simulate a closure. CityBrain traces the impact across nearby roads and flags hospitals connected to affected streets.',
    points: [
      'I modeled roads as graph nodes. A breadth-first traversal in Neo4j groups connected streets by their distance in hops from the closure.',
      'PostGIS connects map geometry to zones and hospitals. A Node.js gateway sends the results from FastAPI to a Flutter map.',
      'Integrated AI-powered RAG with Qdrant to semantically query urban planning regulations from PDFs.',
    ],
    github: 'https://github.com/Shiv-Chavda/citybrain',
    live: 'https://citybrain-frontend.vercel.app',
  },
  {
    slug: 'ytmate',
    flow: ['Transcript', 'ChromaDB', 'Gemini', 'Answer'],
    title: 'YtMate',
    tagline: 'Chat with any YouTube video in plain language',
    tech: ['React', 'FastAPI', 'LangChain', 'ChromaDB', 'RAG'],
    summary:
      'A full-stack, AI-powered chat application for asking questions about YouTube video content, using a retrieval-augmented generation (RAG) pipeline to give context-aware answers.',
    points: [
      'Engineered a FastAPI backend that handles transcript processing, semantic text chunking and vector embedding storage in ChromaDB for efficient similarity search.',
      'Integrated Google’s Gemini LLM with a LangChain-orchestrated pipeline to answer questions using the retrieved transcript passages.',
      'Improved information retrieval speed by over 90% compared to manual viewing.',
    ],
    github: 'https://github.com/Shiv-Chavda/YtMate',
    live: 'https://ytmate-ai.vercel.app',
  },
  {
    slug: 'doodleit',
    flow: ['Touch', 'Socket.IO', 'Room', 'Shared canvas'],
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
    slug: 'groove',
    flow: ['Search', 'Node.js', 'MongoDB', 'Player'],
    title: 'Groove',
    tagline: 'A mobile music player with instant search',
    tech: ['Flutter', 'Node.js', 'MongoDB'],
    summary:
      'A music streaming app with a catalog of over 500 songs. The key interaction is the one before playback, finding a track as you type.',
    points: [
      'Debounced searches group rapid keystrokes into a single request so the server only sees the query once typing pauses.',
      'The Flutter client requests matching tracks from a Node.js service backed by MongoDB.',
    ],
    github: 'https://github.com/Shiv-Chavda/Groove',
  },
  {
    slug: 'jarvis',
    flow: ['Speech', 'Text', 'LLM', 'Voice'],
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
    flow: ['Ratings', 'Pandas', 'Model', 'Suggestions'],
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
  {
    group: 'Languages',
    color: 'magenta',
    items: ['C', 'C++', 'Dart', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'HTML', 'CSS'],
  },
  {
    group: 'Frameworks',
    color: 'cyan',
    items: ['Flutter', 'Node.js', 'Express.js', 'React.js', 'FastAPI', 'Tailwind CSS'],
  },
  {
    group: 'Databases',
    color: 'yellow',
    items: ['PostgreSQL', 'MongoDB', 'Redis', 'Firebase', 'Supabase', 'Neo4j', 'PostGIS', 'Qdrant'],
  },
  {
    group: 'Tools and more',
    color: 'violet',
    items: [
      'Git and GitHub',
      'Docker',
      'Socket.IO and WebSockets',
      'JWT',
      'Postman',
      'Apidog',
      'Linux',
      'REST APIs',
      'RAG',
      'Prometheus',
      'Grafana',
      'Slack',
      'Jira',
    ],
  },
];
