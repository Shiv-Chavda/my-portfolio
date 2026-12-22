// Flat drawn skyline. Shown instantly, and on its own in lite mode.
const layers = [
  { fill: '#4a1670', y: 150, seed: 3, width: 70, height: 230 },
  { fill: '#2b0f52', y: 90, seed: 11, width: 96, height: 210 },
  { fill: '#150632', y: 30, seed: 29, width: 128, height: 170 },
];

function build({ seed, width, height, y }) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const blocks = [];
  for (let x = 0; x < 1600; ) {
    const w = width * (0.55 + rand() * 0.7);
    const h = height * (0.35 + rand() * 0.65);
    const windows = [];
    for (let wy = 600 - y - h + 14; wy < 580 - y; wy += 22) {
      for (let wx = x + 9; wx < x + w - 14; wx += 18) {
        if (rand() > 0.82) windows.push([wx, wy, rand()]);
      }
    }
    blocks.push({ x, w, h, windows });
    x += w + 3;
  }
  return blocks;
}

const skyline = layers.map((l) => ({ ...l, blocks: build(l) }));

export default function SkylinePoster() {
  return (
    <svg className="skyline" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {skyline.map((layer) => (
        <g key={layer.seed}>
          {layer.blocks.map((b) => (
            <g key={b.x}>
              <rect x={b.x} y={600 - layer.y - b.h} width={b.w} height={b.h + layer.y} fill={layer.fill} />
              <rect x={b.x} y={600 - layer.y - b.h} width={b.w} height="3" fill={b.w % 2 > 1 ? '#ff2e88' : '#00e5ff'} />
              {b.windows.map(([wx, wy, r]) => (
                <rect key={`${wx}-${wy}`} x={wx} y={wy} width="8" height="11" fill={r > 0.66 ? '#ffe14d' : r > 0.33 ? '#00e5ff' : '#ff2e88'} opacity="0.75" />
              ))}
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
