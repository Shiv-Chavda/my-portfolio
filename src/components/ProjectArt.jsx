// Original cover art for each project, drawn in code so it stays sharp and tiny.
const INK = '#0d0221';
const PINK = '#ff2e88';
const CYAN = '#00e5ff';
const SUN = '#ffe14d';
const PAPER = '#fff8e7';
const VIOLET = '#5b2bbd';

const nodes = [[70, 180], [130, 120], [105, 62], [210, 92], [200, 176], [285, 140], [310, 62], [345, 190]];
const links = [[0, 1], [1, 2], [1, 3], [1, 4], [3, 6], [3, 5], [4, 5], [5, 7], [5, 6], [2, 3]];

const art = {
  citybrain: (
    <>
      <rect width="400" height="240" fill={VIOLET} />
      {[20, 68, 250, 310, 352].map((x, i) => (
        <rect key={x} x={x} y={120 - i * 14} width="40" height="140" fill={INK} opacity="0.45" />
      ))}
      {links.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={INK} strokeWidth="9" />
      ))}
      {links.map(([a, b], i) => (
        <line key={`${a}+${b}`} className="art-flow" x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={i === 3 || i === 6 ? PINK : CYAN} strokeWidth="4" strokeDasharray="12 8" />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i === 1 ? 17 : 11} fill={i === 1 ? PINK : SUN} stroke={INK} strokeWidth="5" />
      ))}
      <path d="M190 118l12 14 18-10-8 20 18 8-20 4 4 20-14-14-12 14 1-20-20-3 18-9z" fill={PINK} stroke={INK} strokeWidth="4" />
    </>
  ),
  ytmate: (
    <>
      <rect width="400" height="240" fill={PINK} />
      <g transform="rotate(-4 160 120)">
        <rect x="42" y="46" width="232" height="146" rx="8" fill={INK} />
        <rect x="54" y="58" width="208" height="102" fill={VIOLET} />
        <path d="M138 82v54l46-27z" fill={PAPER} stroke={INK} strokeWidth="5" />
        <rect x="54" y="172" width="208" height="8" fill={PAPER} />
        <rect x="54" y="172" width="122" height="8" fill={SUN} />
      </g>
      <g className="art-bob">
        <path d="M232 24h130v70h-78l-28 24 4-24h-28z" fill={PAPER} stroke={INK} strokeWidth="5" />
        {[266, 297, 328].map((x) => (
          <circle key={x} cx={x} cy="59" r="8" fill={INK} />
        ))}
      </g>
      <path d="M270 148h96v52h-20l4 22-28-22h-52z" fill={CYAN} stroke={INK} strokeWidth="5" />
      <path d="M284 166h62M284 182h40" stroke={INK} strokeWidth="6" />
    </>
  ),
  doodleit: (
    <>
      <rect width="400" height="240" fill={SUN} />
      <rect x="28" y="28" width="270" height="184" fill={PAPER} stroke={INK} strokeWidth="6" />
      <path className="art-draw" pathLength="100" d="M58 170c20-90 60-120 72-70s-30 80 6 76 50-110 82-100-6 90 24 92 24-30 36-44" fill="none" stroke={PINK} strokeWidth="9" strokeLinecap="round" />
      <path d="M70 66l10 18 20 3-15 14 4 20-19-10-18 10 4-20-15-14 20-3z" fill={CYAN} stroke={INK} strokeWidth="4" />
      <g transform="rotate(38 320 120)">
        <rect x="306" y="40" width="30" height="128" fill={VIOLET} stroke={INK} strokeWidth="5" />
        <path d="M306 168h30l-15 34z" fill={PAPER} stroke={INK} strokeWidth="5" />
        <rect x="306" y="40" width="30" height="22" fill={PINK} stroke={INK} strokeWidth="5" />
      </g>
    </>
  ),
  jarvis: (
    <>
      <rect width="400" height="240" fill={INK} />
      {[104, 78, 52].map((r, i) => (
        <circle key={r} cx="200" cy="120" r={r} fill="none" stroke={[VIOLET, PINK, CYAN][i]} strokeWidth="6" strokeDasharray={i === 1 ? '30 14' : undefined} />
      ))}
      {[28, 54, 84, 46, 68, 34].map((h, i) => (
        <rect key={h} className="art-wave" style={{ animationDelay: `${i * -0.17}s` }} x={160 + i * 14} y={120 - h / 2} width="9" height={h} rx="4" fill={SUN} />
      ))}
      {[[26, 54], [30, 120], [26, 186]].map(([x, y]) => (
        <path key={y} d={`M${x} ${y}h54`} stroke={CYAN} strokeWidth="6" />
      ))}
      {[[320, 54], [316, 120], [320, 186]].map(([x, y]) => (
        <path key={y} d={`M${x} ${y}h54`} stroke={PINK} strokeWidth="6" />
      ))}
    </>
  ),
  movies: (
    <>
      <rect width="400" height="240" fill={CYAN} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${52 + i * 104} ${i === 1 ? 34 : 54}) rotate(${(i - 1) * 8} 44 66)`}>
          <rect width="88" height="132" fill={[VIOLET, PINK, INK][i]} stroke={INK} strokeWidth="6" />
          <circle cx="44" cy="50" r="22" fill={[SUN, PAPER, PINK][i]} />
          <path d="M16 96h56M16 112h36" stroke={PAPER} strokeWidth="7" />
        </g>
      ))}
      <path d="M200 160l13 27 30 4-22 21 6 29-27-15-27 15 6-29-22-21 30-4z" fill={SUN} stroke={INK} strokeWidth="6" />
    </>
  ),
};

export default function ProjectArt({ slug }) {
  return (
    <svg className="art" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {art[slug]}
    </svg>
  );
}
