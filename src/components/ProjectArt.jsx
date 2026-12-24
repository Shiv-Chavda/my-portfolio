// Small app marks, drawn on the same 80-unit grid as the rest of the set.
const marks = {
  citybrain: (
    <>
      <path fill="#fffef1" d="m10 28 19-8 22 7 18-8v37l-18 8-22-8-19 8z" />
      <path d="m29 20v36m22-29v37" strokeWidth="1.5" />
      <path stroke="#18bfae" strokeWidth="4" d="m13 40 11-4 14 10 11-1 16 6" />
      <path d="M19 51q5-10 20-13" strokeDasharray="2 5" />
      <g className="float">
        <path fill="#ff4059" d="M55 24c0 8-13 22-13 22S29 32 29 24a13 13 0 0 1 26 0Z" />
        <circle cx="42" cy="24" r="5" fill="#fff" />
      </g>
    </>
  ),
  ytmate: (
    <>
      <rect x="9" y="16" width="53" height="40" rx="6" fill="#fffdf4" />
      <path d="M19 48h29" strokeWidth="2" />
      <path fill="#ff354e" d="M28 23v18l16-9z" />
      <g className="float">
        <path
          d="M48 39h16a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-4l-10 7 1-7h-4a6 6 0 0 1-6-6V45a6 6 0 0 1 7-6Z"
          fill="#ad94fb"
        />
        <path d="M49 48h13M49 54h8" strokeWidth="2.5" />
      </g>
    </>
  ),
  doodleit: (
    <>
      <path
        d="M45 23C50 2 22 6 25 25 7 12 1 44 20 42 0 58 25 72 31 54c3 22 29 10 16-5 21 9 22-24 4-18Z"
        fill="#fffdf0"
      />
      <circle cx="34" cy="37" r="13" fill="#ffcd32" />
      <path d="M30 32v3m8-3v3m-9 5q5 6 10 0" strokeWidth="2.3" />
      <path className="float" d="m64 31 9 6-18 26-11 6 2-12z" fill="#ff6f56" />
      <path d="m46 57 9 6-11 6Z" fill="#fff6e1" />
    </>
  ),
  groove: (
    <g className="record">
      <circle cx="40" cy="40" r="29" fill="#242336" />
      <path
        d="M16 40a24 24 0 0 1 18-23m30 23a24 24 0 0 1-18 23M21 39A19 19 0 0 1 34 22m25 19A19 19 0 0 1 46 58"
        stroke="#fffdf0"
        strokeWidth="1.8"
      />
      <circle cx="40" cy="40" r="14" fill="#ff435c" />
      <circle cx="40" cy="40" r="4" fill="#fff" />
    </g>
  ),
  jarvis: (
    <>
      <path d="M20 34v5a20 20 0 0 0 40 0v-5M40 59v9m-10 0h20" strokeWidth="4" />
      <rect x="27" y="10" width="26" height="41" rx="13" fill="#fff" />
      <path d="M28 24h7m-7 8h7m10-8h7m-7 8h7" />
      <path className="float" d="M13 21v6m6-10v11m42-11v11m6-7v6" stroke="#2277b6" strokeWidth="4" />
    </>
  ),
  movies: (
    <>
      <rect x="13" y="31" width="54" height="33" rx="4" fill="#fffdf0" />
      <path d="M21 42h37m-37 8h37m-22 1v12" strokeWidth="2" />
      <g className="clap" transform="rotate(-14 13 31)">
        <path fill="#242336" d="M13 31V20h54v11Z" />
        <path d="m21 22 5 7m7-7 5 7m7-7 5 7m7-7 5 7" stroke="white" strokeWidth="4" />
      </g>
    </>
  ),
};

export default function ProjectArt({ slug }) {
  return (
    <span className={'print ' + slug} aria-hidden="true">
      <svg
        viewBox="0 0 80 80"
        fill="none"
        stroke="#181820"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {marks[slug]}
      </svg>
    </span>
  );
}
