// A two-ink city, printed in layers. Rooflines, windows and cables share
// the same coordinate system so the whole strip scales as one drawing.
const buildings = [
  [0, 112, 106, 'mast'],
  [99, 83, 68],
  [157, 76, 52, 'tank'],
  [218, 54, 34],
  [261, 55, 21],
  [318, 86, 39],
  [388, 99, 14],
  [461, 163, 23],
  [614, 105, 34],
  [718, 97, 52, 'mast'],
  [802, 69, 39],
  [871, 62, 76],
  [925, 59, 98, 'tank'],
  [979, 77, 55],
  [1047, 63, 118, 'mast'],
  [1102, 69, 84],
  [1162, 56, 149, 'spire'],
  [1202, 95, 96, 'tank'],
  [1283, 54, 170],
  [1322, 87, 220, 'mast'],
  [1401, 77, 176],
];
function Building({ x, w, h, roof }) {
  const side = Math.round(w * 0.27);
  return (
    <g
      transform={`translate(${x} ${330 - h})`}
      stroke="var(--outline)"
      strokeWidth="1.5"
      fill="var(--walls)"
      strokeLinejoin="round"
    >
      {roof === 'tank' && (
        <g transform={`translate(${w * 0.45} -1)`}>
          <path d="M-10 0v-20L10 0v-20L-10 0M-14-15v-25l14-9 14 9v25z" />
          <path fill="var(--outline)" d="M-15-38l15-12 15 12zm19 3h7v17H4z" />
          <path d="M-14-32h28m-28 10h28" />
        </g>
      )}
      {roof === 'mast' && <path d="M8 0v-16h20v16m-6-17v-36m-8 11h17m-17 6h17M38 0v-9h10v9" />}
      {roof === 'spire' && (
        <path d="M6 0v-18h6v-17h6v-13h4l3-41 3 41h5v13h6v17h6V0M25-33v27m-6-16v17m12-17v17" />
      )}
      <path d={`M0 0l${side} -7 ${w - side} 7v${h + 10}H0Z`} />
      <path d={`M0 0l${side} -7v${h + 16}H0Z`} fill="var(--shade)" />
      <rect
        y="6"
        x={side + 4}
        width={w - side - 10}
        height={h}
        fill={x % 2 ? 'url(#grid-light)' : 'url(#grid-strip)'}
        stroke="none"
      />
      <path d={`M0 2l${side} -6 ${w - side} 6`} fill="none" />
    </g>
  );
}
export default function Skyline() {
  return (
    <>
      <div className="sun-print">
        <i />
        <svg viewBox="0 0 320 320" fill="currentColor">
          <path d="m-35 127 95-9 94 3-156 7m269 82 164-14-25 9-154 11 35-5zm-87 22 133-13-88 12zm-38-147 99-6-33 5z" />
          <path d="M247 38q8 0 14 7 3-10 19-14-13 8-17 18zm34 29q7-3 16 4 3-8 18-10-11 4-17 13zM16 190q8-3 13 4 4-7 12-6-7 2-12 10z" />
        </svg>
      </div>
      <svg
        className="city"
        width="1440"
        height="330"
        viewBox="0 0 1440 330"
        preserveAspectRatio="none"
        role="presentation"
      >
        <defs>
          <pattern id="grid-light" width="17" height="29" patternUnits="userSpaceOnUse">
            <path fill="var(--panes)" d="M1 1h4v5H1zm8 0h4v5H9zm0 10h4v5H9zm-8 9h4v5H1zm8 0h4v5H9z" />
            <path fill="var(--lit)" d="M1 11h4v5H1z" />
          </pattern>
          <pattern id="grid-strip" width="11" height="13" patternUnits="userSpaceOnUse">
            <path fill="var(--panes)" d="M2 0h2v10H2zm5 0h2v10H7z" />
          </pattern>
          <pattern id="half-tone" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="var(--outline)" />
          </pattern>
        </defs>
        <path
          fill="var(--distant)"
          d="M0 330V120h59v40h19v-26h12v-15h13v14h10v77h38v-39h27v61h41v-23h47v49h78v-32h9v-8h7v-11h9v11h5v8h7v34h83v-19h25v27h77v-36h37v42h33v-61h37v42h26v-56h51v26h37v-19h27v-13h11v-9h11v9h10v13h17v-69h29v38h19v-42h36v34h38v-61h27v50h23V89h21v-5h23v54h22V72h46v38h15V62h20V45h12v16h18v62h30v-20h40V83h28v-9h23v44h79v212z"
        />
        <path fill="url(#half-tone)" opacity=".45" d="M0 330V125l390 194L840 243 1440 58v272z" />
        <g>
          {buildings.map(([x, w, h, roof]) => (
            <Building key={x} x={x} w={w} h={h} roof={roof} />
          ))}
        </g>
        <g stroke="var(--bridge)" fill="none">
          <path d="M526 348Q719 328 852 209Q1050 329 1298 136Q1361 232 1468 203" strokeWidth="4" />
          <path d="M552 345Q734 334 866 216Q1070 332 1310 149Q1361 238 1468 217" strokeWidth="1.7" />
          <path
            d="M748 296v32m17-43v39m17-50v48m17-59v57m17-72v69m17-82v79m47-89v87m19-81v78m19-72v70m20-61v59m21-55v52m21-49v47m22-46v43m23-43v41m23-44v42m23-45v43m22-48v45m22-52v48m22-55v52m22-61v59m22-69v66m22-77v75m22-86v84m21-99v96m19-111v108m52-91v84m30-65v59m31-52v48m31-47v42"
            strokeWidth="1.3"
          />
          <path strokeWidth="6" d="M554 352 1448 255m-824 105 824-93" />
          <path
            fill="var(--bridge)"
            d="M838 334v-128h6v-10h5v12h14v-12h5v10h5v128h-9v-81q-8-21-17 0v81zM1274 310V136h7v-16h6v16h19v-16h7v16h7v174h-12V178q-11-26-22 0v132Z"
          />
        </g>
      </svg>
    </>
  );
}
