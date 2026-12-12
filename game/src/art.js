// Original SVG creature art, drawn in code: drowned silhouettes with
// lantern-lit eyes. Each enemy kind has its own shape language.
const eyes = (x1, x2, y, r = 4.5, color = '#ffd76a') =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;

const ART = {
  wisp: `
    <path d="M100 18 C126 58 148 78 148 118 a48 52 0 1 1 -96 0 C52 78 74 58 100 18Z" fill="#3a2c4e"/>
    <path d="M100 44 C118 72 132 86 132 114 a32 36 0 1 1 -64 0 C68 86 82 72 100 44Z" fill="#ff8a3c" opacity=".85"/>
    <path d="M100 78 C110 94 116 102 116 116 a16 18 0 1 1 -32 0 C84 102 90 94 100 78Z" fill="#ffe9a8"/>
    ${eyes(84, 116, 118, 5, '#2a1602')}
    <path d="M60 196 q14-12 26 0 q13-12 26 0 q13-12 26 0" stroke="#7fd4c1" stroke-width="4" fill="none" opacity=".6"/>`,
  hound: `
    <path d="M38 150 q-16-34 8-52 l26-8 q6-26 30-30 l34 10 q26 4 30 26 l14 40 q4 16-12 18 l-118 8 q-14 0-12-12Z" fill="#2e3d4a"/>
    <path d="M132 62 l14-30 16 26 M96 58 L88 28 l24 20" fill="#22303c"/>
    <path d="M150 96 l30 10-26 12 M52 150 l-8 44 M150 156 l6 40" stroke="#22303c" stroke-width="13" stroke-linecap="round"/>
    ${eyes(140, 162, 84, 5, '#a9ecdd')}
    <path d="M156 112 l6 12 7-11 7 11 6-12" stroke="#e8f4f0" stroke-width="4" fill="none"/>
    <path d="M40 120 q-30 4-34-26" stroke="#2e3d4a" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  scribe: `
    <path d="M100 26 a34 38 0 1 1 0 76 a34 38 0 0 1 0-76Z" fill="#cbbfa5"/>
    <path d="M58 108 q42-20 84 0 l14 84 H44Z" fill="#33415e"/>
    <rect x="118" y="118" width="58" height="72" rx="5" fill="#e8dcc0" transform="rotate(8 147 154)"/>
    <path d="M128 140 h40 M128 154 h40 M128 168 h28" stroke="#7a6a4a" stroke-width="4"/>
    ${eyes(86, 114, 62, 5, '#1c2436')}
    <path d="M84 88 q16 8 32 0" stroke="#1c2436" stroke-width="4" fill="none"/>
    <path d="M64 40 q36-26 72 0 l-6-18 q-30-16-60 0Z" fill="#22304a"/>
    <path d="M52 130 q-24 26-10 52 M150 122 q26 10 24 40" stroke="#33415e" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  crab: `
    <ellipse cx="100" cy="128" rx="66" ry="48" fill="#7a3226"/>
    <path d="M44 108 a66 48 0 0 1 112 0 q-56-22-112 0Z" fill="#9c4632"/>
    <circle cx="34" cy="76" r="30" fill="#9c4632"/><circle cx="166" cy="76" r="30" fill="#9c4632"/>
    <path d="M34 52 l-14-22 M166 52 l14-22" stroke="#7a3226" stroke-width="14" stroke-linecap="round"/>
    <path d="M84 84 v-26 M116 84 v-26" stroke="#7a3226" stroke-width="9" stroke-linecap="round"/>
    ${eyes(84, 116, 52, 7)}
    <path d="M44 160 l-26 26 M70 172 l-14 26 M156 160 l26 26 M130 172 l14 26" stroke="#7a3226" stroke-width="11" stroke-linecap="round"/>
    <path d="M78 128 q22 12 44 0" stroke="#3a140c" stroke-width="5" fill="none"/>`,
  gargoyle: `
    <path d="M52 74 L14 30 q44-6 62 26 M148 74 L186 30 q-44-6-62 26" fill="#3d465e"/>
    <path d="M100 34 a36 40 0 1 1 0 80 a36 40 0 0 1 0-80Z" fill="#55617e"/>
    <path d="M70 44 L56 14 l28 16 M130 44 L144 14 L116 30" fill="#424e68"/>
    <path d="M60 116 q40-16 80 0 l10 76 H50Z" fill="#424e68"/>
    <path d="M84 128 h32 l6 40 H78Z" fill="#c9a13c"/>
    <circle cx="100" cy="176" r="8" fill="#8a6a1e"/>
    ${eyes(84, 116, 70, 6, '#ffb347')}
    <path d="M82 96 l6 12 6-10 6 10 6-12" stroke="#e8ecf6" stroke-width="4" fill="none"/>`,
  wraith: `
    <path d="M100 16 C140 16 156 52 154 96 l8 96 -22-18 -14 20 -16-20 -16 20 -14-20 -22 18 8-96 C44 52 60 16 100 16Z" fill="#274b52" opacity=".94"/>
    <path d="M100 34 C128 34 140 60 139 94 l4 62 -16-12 -13 14 -14-14 -14 14 -13-14 -16 12 4-62 C60 60 72 34 100 34Z" fill="#35707a" opacity=".8"/>
    ${eyes(82, 118, 74, 6, '#c9f5ea')}
    <ellipse cx="100" cy="104" rx="10" ry="16" fill="#0e2a30"/>
    <path d="M52 110 q-30 14-34 44 M148 110 q30 14 34 44" stroke="#35707a" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  tollkeeper: `
    <path d="M100 22 a32 36 0 1 1 0 72 a32 36 0 0 1 0-72Z" fill="#d8c8a8"/>
    <path d="M58 34 h84 l-8-20 H66Z" fill="#2c2438"/>
    <path d="M56 100 q44-18 88 0 l16 94 H40Z" fill="#2c2438"/>
    <path d="M40 130 q60 22 120 0" stroke="#c9a13c" stroke-width="6" fill="none"/>
    <circle cx="66" cy="142" r="11" fill="#f5c542"/><circle cx="100" cy="148" r="11" fill="#f5c542"/><circle cx="134" cy="142" r="11" fill="#f5c542"/>
    ${eyes(86, 114, 56, 5, '#1c1426')}
    <path d="M82 80 q18-8 36 0" stroke="#1c1426" stroke-width="5" fill="none"/>
    <path d="M158 96 v84 M146 108 h24" stroke="#8a6a3a" stroke-width="9" stroke-linecap="round"/>
    <circle cx="158" cy="88" r="13" fill="none" stroke="#c9a13c" stroke-width="6"/>`,
  mothmother: `
    <path d="M96 84 C50 30 6 36 14 84 C20 120 62 118 96 100 M104 84 C150 30 194 36 186 84 C180 120 138 118 104 100" fill="#6a5570"/>
    <path d="M94 118 C58 104 30 122 40 150 C48 172 80 160 96 140 M106 118 C142 104 170 122 160 150 C152 172 120 160 104 140" fill="#58455e"/>
    <ellipse cx="100" cy="116" rx="24" ry="62" fill="#d8c8b0"/>
    <path d="M84 70 q16 10 32 0 M82 104 q18 10 36 0 M84 140 q16 10 32 0" stroke="#a8906e" stroke-width="5" fill="none"/>
    <path d="M88 56 C74 34 54 28 40 34 M112 56 C126 34 146 28 160 34" stroke="#d8c8b0" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eyes(88, 112, 66, 6, '#2c1c34')}
    <circle cx="52" cy="76" r="10" fill="#ffd76a" opacity=".75"/><circle cx="148" cy="76" r="10" fill="#ffd76a" opacity=".75"/>`,
  keeper: `
    <path d="M70 196 L84 66 h32 l14 130Z" fill="#3a4666"/>
    <path d="M84 66 h32 l4 34 H80Z" fill="#ffd76a"/>
    <path d="M80 100 h40 M78 132 h44 M74 164 h52" stroke="#232d45" stroke-width="8"/>
    <path d="M62 52 h76 l-10-26 H72Z" fill="#232d45"/>
    <circle cx="100" cy="82" r="15" fill="#fff3c4"/>
    <path d="M100 82 L186 44 L186 122Z" fill="#ffe9a8" opacity=".34"/>
    <path d="M100 82 L14 44 L14 122Z" fill="#ffe9a8" opacity=".2"/>
    ${eyes(92, 108, 82, 4, '#7a4a08')}
    <path d="M84 120 q-40 20-48 60 M116 120 q40 20 48 60" stroke="#3a4666" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M40 204 q16-12 30 0 q15-12 30 0 q15-12 30 0 q15-12 30 0" stroke="#7fd4c1" stroke-width="5" fill="none" opacity=".7"/>`,
};

export function enemyArt(kind) {
  return `<svg viewBox="0 0 200 220" aria-hidden="true">${ART[kind] || ART.wisp}</svg>`;
}

// Wren, the lantern-keeper, standing in the ferry with her pole and light.
export function ferrymanArt() {
  return `<svg viewBox="0 0 200 240" aria-hidden="true">
    <path d="M28 214 q72 22 144 0 l-16 18 H46Z" fill="#4a3220"/>
    <path d="M40 214 h120" stroke="#6a4a2c" stroke-width="6"/>
    <path d="M100 62 a26 30 0 1 1 0 60 a26 30 0 0 1 0-60Z" fill="#e8c8a0"/>
    <path d="M72 66 q28-34 56 0 l4-14 q-32-24-64 0Z" fill="#5d2f1e"/>
    <path d="M64 122 q36-18 72 0 l12 84 H52Z" fill="#8c4a2a"/>
    <path d="M64 122 q36-18 72 0 l4 26 q-40-16-80 0Z" fill="#a85a34"/>
    <path d="M88 140 h24 l4 66 H84Z" fill="#6a3a20"/>
    <path d="M136 128 q30 6 36 34" stroke="#8c4a2a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M66 130 q-26 16-30 44" stroke="#8c4a2a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M36 96 v118" stroke="#6a4a2c" stroke-width="8" stroke-linecap="round"/>
    <g>
      <rect x="152" y="150" width="38" height="48" rx="7" fill="#2c2438"/>
      <rect x="158" y="157" width="26" height="34" rx="5" fill="#ffd76a"/>
      <path d="M171 164 c6 8 8 11 8 16 a8 9 0 1 1 -16 0 c0-5 2-8 8-16Z" fill="#ff7a3c"/>
      <path d="M160 150 a11 10 0 0 1 22 0" stroke="#2c2438" stroke-width="6" fill="none"/>
      <circle cx="171" cy="174" r="40" fill="#ffb347" opacity=".22"/>
    </g>
    ${eyes(90, 110, 88, 4, '#2c1c10')}
    <path d="M90 106 q10 6 20 0" stroke="#2c1c10" stroke-width="4" fill="none"/>
  </svg>`;
}
