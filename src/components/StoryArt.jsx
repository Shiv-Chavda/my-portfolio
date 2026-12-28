// Small original comic scenes for each chapter of the timeline.
function Grid() {
  return (
    <>
      <circle fill="#fff2ae" stroke="none" cx="158" cy="52" r="35" />
      <path
        fill="#d44a42"
        stroke="none"
        d="M0 92V61h15V45h17v14h9v11h33V48h11v14h8v6h35V58h21v8h15V46h10v21h21v-9h31v44z"
      />
      <g fill="none">
        <path
          d="M0 5Q49 34 106 17Q169 42 228 25M0 26Q52 59 104 34Q178 63 226 49M0 40Q54 76 104 49Q160 78 226 64"
          strokeWidth="1.5"
        />
        <path d="M84 92L114 6l28 86M94 64l37 6-27-29 17-13m-17 1 18 12-25 29 37-7M95 91l34-21m-29 0 31 21M87 20h54l-27-9zM78 36h70l-34-10zM73 51h80l-39-10z" />
        <path d="M54 90V51m-9 2h18m-13 7h11m124 26V54m-9 3h18m-13 6h11" strokeWidth="3" />
        <path d="M153 15l6-9m1 14 14-6M66 22l-10-8" />
      </g>
      <path fill="#1d2532" d="M0 78q34-12 71 0t65-1q52-10 84 7v28H0Z" />
      <path d="M52 109l62-31 48 31Z" fill="#78899d" />
      <path d="M111 85l2-5m-8 17 4-9m-9 23 4-10" stroke="#fff6c6" strokeWidth="3" />
      <path d="M0 90l61-4-53 14m141-16 66 8-39-10" fill="#ff7856" stroke="none" />
    </>
  );
}
function Messages() {
  return (
    <>
      <g transform="rotate(-13 102 60)">
        <rect x="71" y="15" width="63" height="104" rx="10" fill="#202339" />
        <rect x="68" y="13" width="62" height="102" rx="10" fill="#fffdf2" />
        <rect x="74" y="24" width="50" height="75" rx="4" fill="#69b6fa" />
        <path d="M94 19h11" />
        <circle cx="99" cy="55" r="14" fill="#ffda53" />
        <path d="M94 52v1m10-1v1m-9 5q4 4 8 0" fill="none" />
      </g>
      <g className="lift">
        <path
          fill="#191b2a"
          d="M121 20h51q6 0 6 8v21q0 9-7 9h-17l-12 10 1-10h-20q-10 0-10-10V29q0-9 8-9Z"
        />
        <path
          fill="#fffdf4"
          d="M120 16h49q6 0 6 8v21q0 9-7 9h-17l-12 10 1-10h-20q-10 0-10-10V25q0-9 10-9Z"
        />
        <path d="M143 46C113 28 139 18 143 30C150 17 172 29 143 46Z" fill="#ff4866" />
        <path
          d="M43 54h33q10 0 10 10v13q0 8-10 8h-4l1 10-12-10H43q-10 0-10-8V64q0-10 10-10Z"
          fill="#fffcf1"
        />
        <path d="M47 70h1m11 0h1m11 0h1" strokeWidth="6" />
      </g>
      <path fill="none" d="M175 67l9 8m-16-4 3 13m-117-45-14-6m17-1-8-11m131-1 11-6" />
      <path fill="#ffe474" d="M146 76q0 10 12 11-10 2-12 11-1-10-11-11 10-1 11-11Z" />
    </>
  );
}
function Graduate() {
  return (
    <>
      <path fill="#fff8dc" d="M59 76h100l11 35H49Z" />
      <path fill="#fa8a60" d="M43 84q37-10 66 7 30-17 67-7v20q-42-7-67 2-30-8-66-2Z" />
      <path fill="#fff9eb" d="M50 73q33-6 59 13 25-19 60-13v25q-32-8-60 5-25-13-59-5Z" />
      <path
        d="M109 86v17M58 80q22-3 40 7m22 0q16-10 41-7M58 87q22-3 40 6m22 0q16-10 41-6"
        fill="none"
        strokeWidth="1.5"
      />
      <g className="lift">
        <g transform="rotate(-10 112 34)">
          <path d="M76 32v22q34 24 68 0V32" fill="#44547e" />
          <path d="M53 32l57-22 58 22-58 21Z" fill="#252b49" />
          <path d="M110 31l42 8v20" fill="none" stroke="#f9ba46" strokeWidth="4" />
          <circle cx="110" cy="31" r="4" fill="#ffe591" />
          <path fill="#ffce51" d="M152 55l-6 15 11 1Z" />
          <path d="M62 31l46-16" stroke="#bcdafa" />
        </g>
      </g>
      <path
        fill="#ffd253"
        d="M55 10q0 10 11 11-10 1-11 11-1-10-11-11 10-2 11-11Zm120 29q0 11 13 13-12 1-13 13-1-11-12-13 11-2 12-13Z"
      />
      <path d="M64 63l-11-7m15 1-4-9m86-32 5-8m-2 13 12-6" fill="none" />
    </>
  );
}
const scenes = { infra: Grid, mobile: Messages, school: Graduate };

export default function StoryArt({ scene }) {
  const Scene = scenes[scene];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 106"
      preserveAspectRatio="xMidYMid slice"
      className="story-art"
      stroke="#1c1b28"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id={'ink-' + scene} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#19142d" stroke="none" />
        </pattern>
      </defs>
      <path fill="var(--print)" stroke="none" d="M0 0h220v106H0z" />
      <path
        stroke="none"
        fill={'url(#ink-' + scene + ')'}
        opacity=".27"
        d="M0 0h87L0 96ZM98 106 220 2v104Z"
      />
      <path
        d="M0 32l57 18L0 44m0 35 56-14L0 85M220 4l-65 21 65-12m0 62-76-18 76 31"
        fill="#fff8"
        stroke="none"
      />
      <Scene />
    </svg>
  );
}
