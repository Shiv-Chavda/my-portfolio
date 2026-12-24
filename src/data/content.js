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
 {value:'Flutter', label:'Mobile'},
 {value:'Node.js', label:'Backend'},
 {value:'Python', label:'Data'}
];

export const experience = [
  {
    title: 'Flutter Developer Intern',
    org: 'Debound',
    period: 'Dec 2025 – Apr 2026',
    points: [
      'Built finance, bill verification and project closure screens for Rodic Infra Management, a platform for infrastructure teams.',
      'Mapped contractor bills through multiple approval stages so reviewers could follow each decision. I also brought web workflows to mobile and added offline caching.',
    ],
  },
  {
    title: 'Flutter Developer Intern',
    org: 'Etycia Global',
    period: 'May – Jul 2025',
    points: [
      'Worked in a team of four on Urban Streets, a community app, and Singles Unplugged, a dating app.',
      'Built real-time chat with WebSockets and connected the Flutter clients to more than 50 REST endpoints backed by Node.js and PostgreSQL.',
    ],
  },
  {
    title: 'B.Tech, Computer Science and Engineering',
    org: 'IIIT Vadodara',
    period: 'Dec 2022 – May 2026',
    points: ['Studied algorithms, operating systems, networking and databases at the Indian Institute of Information Technology Vadodara.'],
  },
];

export const projects = [
  {
    slug: 'citybrain',
    flow: ['Flutter map', 'Node.js', 'FastAPI', 'Neo4j + PostGIS'],
    title: 'CityBrain',
    tagline: 'Map how a road closure affects access to hospitals in Ahmedabad.',
    tech: ['Flutter', 'Node.js', 'FastAPI', 'Neo4j', 'PostGIS', 'Qdrant', 'RAG'],
    summary:
      'Pick a road in Ahmedabad and simulate a closure. CityBrain traces the impact across nearby roads and flags hospitals connected to affected streets.',
    points: [
      'I modeled roads as graph nodes. A breadth-first traversal in Neo4j groups connected streets by their distance in hops from the closure.',
      'PostGIS connects map geometry to zones and hospitals. A Node.js gateway sends the results from FastAPI to a Flutter map.',
      'A second pipeline searches planning documents with Qdrant so users can look up the rules behind a decision.',
    ],
    github: 'https://github.com/Shiv-Chavda/citybrain',
    live: 'https://citybrain-frontend.vercel.app',
  },
  {
    slug: 'ytmate',
    flow: ['Transcript', 'ChromaDB', 'Gemini', 'Answer'],
    title: 'YtMate',
    tagline: 'Ask a video a question and get an answer grounded in its transcript.',
    tech: ['React', 'FastAPI', 'LangChain', 'ChromaDB', 'RAG'],
    summary: 'Paste a YouTube video ID, then ask about a topic without scrubbing through the recording.',
    points: [
      'FastAPI breaks the transcript into passages and stores their embeddings in ChromaDB.',
      'For each question the retriever finds the closest passages and sends them to Gemini with the question.',
    ],
    github: 'https://github.com/Shiv-Chavda/YtMate',
    live: 'https://ytmate-ai.vercel.app',
  },
  {
    slug: 'doodleit',
    flow: ['Touch', 'Socket.IO', 'Room', 'Shared canvas'],
    title: 'DoodleIt',
    tagline: 'Draw on one phone and watch the sketch appear on the others.',
    tech: ['Flutter', 'Node.js', 'Socket.IO', 'MongoDB'],
    summary: 'A private room, a blank canvas and a group of friends trying to guess the drawing.',
    points: [
      'Socket.IO carries brush strokes and guesses between players in the same room.',
      'The Node.js server tracks the score as players guess, and MongoDB stores game data.',
    ],
    github: 'https://github.com/Shiv-Chavda/DoodleIt',
  },
  {
    slug: 'groove',
    flow: ['Search', 'Node.js', 'MongoDB', 'Player'],
    title: 'Groove',
    tagline: 'Browse, search and stream music in a Flutter app.',
    tech: ['Flutter', 'Node.js', 'MongoDB'],
    summary: 'A cross-platform player with search by artist, track or genre and a personal collection of liked songs.',
    points: [
      'Search waits 300 milliseconds after the last keystroke to avoid a request for every letter.',
      'The Express API serves the catalog from MongoDB. Flutter handles playback and saves preferences locally.',
    ],
    github: 'https://github.com/Shiv-Chavda/Groove',
  },
  {
    slug: 'jarvis',
    flow: ['Speech', 'Text', 'LLM', 'Voice'],
    title: 'Jarvis',
    tagline: 'Ask a question by voice and hear the answer read back.',
    tech: ['Flutter', 'DeepSeek', 'Gemini', 'TTS/STT', 'Firebase'],
    summary: 'A Flutter assistant that accepts speech or text and can read a reply aloud.',
    points: [
      'Speech recognition turns a spoken question into editable text.',
      'The app sends the request to Gemini or DeepSeek, then passes the response to text-to-speech.',
    ],
    github: 'https://github.com/Shiv-Chavda/Jarvis',
  },
  {
    slug: 'movies',
    flow: ['Ratings', 'Pandas', 'Model', 'Suggestions'],
    title: 'Movie recommender',
    tagline: 'Find films using patterns in movie ratings.',
    tech: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Jupyter Notebook'],
    summary: 'A movie recommendation engine using collaborative filtering techniques in Python.',
    points: [
      'I saved the trained model separately so it can suggest titles without retraining.',
      'I prepared the ratings data with Pandas and NumPy.',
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
