/*
 * What is behind each of the six doors.
 * Every room has a title, a caption, art (SVG) and optionally walkers (footprints).
 * To change guest names, edit the "walkers" lists below.
 */

/* Makes `count` copies of a piece of art. */
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");

const snowfall = repeat(60, (i) => `
  <circle class="snow" cx="${(i * 137) % 1000}" cy="0" r="${2 + (i % 3)}" fill="#fff" opacity=".8"
          style="animation-delay:-${(i * 0.53) % 7}s; animation-duration:${6 + (i % 4)}s"/>`);

/* ---------- Bathrooms ---------- */
/* Half of the round row of sinks. The two halves slide apart to show the Chamber. */
function sinks(x) {
  return repeat(2, (i) => `
    <g transform="translate(${x + i * 105} 0)" stroke="#2c3a3a" stroke-width="3">
      <path d="M10 250 V170 Q52 110 95 170 V250Z" fill="#b9d6d8"/>
      <path d="M28 230 L60 170 M45 238 L70 192" stroke="#fff" stroke-width="4" fill="none"/>
      <path d="M0 300 H105 Q100 350 52 350 Q5 350 0 300Z" fill="#e8ece6"/>
      <rect x="32" y="348" width="41" height="112" fill="#cfd5cd"/>
      <path d="M52 298 V272 Q52 260 68 264" fill="none" stroke="#b9952f" stroke-width="7"/>
    </g>`);
}

/* A girl ghost, floating and crying. */
function ghost(x, y) {
  return `
  <g transform="translate(${x} ${y})">
    <g class="float" opacity=".78">
      <path d="M-30 -20 Q-55 40 -45 120 Q-25 95 -12 130 Q2 100 18 140 Q28 100 50 115 Q48 30 30 -20Z" fill="#d8f1ff"/>
      <circle cx="-46" cy="-48" r="17" fill="#9fc4d8"/><circle cx="46" cy="-48" r="17" fill="#9fc4d8"/>
      <circle cy="-52" r="40" fill="#e9f8ff"/>
      <path d="M-40 -58 Q0 -118 40 -58 Q10 -80 0 -76 Q-15 -82 -40 -58Z" fill="#9fc4d8"/>
      <g fill="none" stroke="#3c6072" stroke-width="3">
        <circle cx="-15" cy="-52" r="13"/><circle cx="15" cy="-52" r="13"/>
        <path d="M-2 -52 H2 M-14 -22 Q0 -34 14 -22"/>
      </g>
      <circle cx="-15" cy="-52" r="3" fill="#3c6072"/><circle cx="15" cy="-52" r="3" fill="#3c6072"/>
      <path class="zzz" d="M-22 -35 q-7 11 0 14 q7 -3 0 -14Z M22 -35 q-7 11 0 14 q7 -3 0 -14Z" fill="#4aa8e0"
            style="animation-direction:reverse; animation-duration:1.6s"/>
    </g>
  </g>`;
}

/* ---------- Furniture for the floor plans ---------- */
function bed(x, y) {
  return `
  <g transform="translate(${x} ${y})" stroke="#3b2412" stroke-width="2.5">
    <rect width="70" height="110" rx="4" fill="#dcc290"/>
    <rect x="12" y="8" width="46" height="24" rx="8" fill="#f6ead0"/>
    <rect y="42" width="70" height="68" fill="#8c3b2e" opacity=".75"/>
    <circle r="7" fill="#3b2412"/><circle cx="70" r="7" fill="#3b2412"/>
    <circle cy="110" r="7" fill="#3b2412"/><circle cx="70" cy="110" r="7" fill="#3b2412"/>
    <text class="zzz map-text" x="48" y="20" font-size="24" stroke="none"
          style="animation-delay:-${(x + y) % 3}s">z z</text>
  </g>`;
}

function tree(x, y) {
  return `
  <g transform="translate(${x} ${y})" stroke="#3b2412" stroke-width="2">
    <rect x="-8" y="40" width="16" height="20" fill="#6b4424"/>
    <path d="M0 -70 L-35 -20 L-20 -20 L-48 15 L-28 15 L-58 45 L58 45 L28 15 L48 15 L20 -20 L35 -20Z" fill="#4c6b3c"/>
    <circle class="flicker" cx="0" cy="-70" r="8" fill="#ffd45e"/>
    <circle class="flicker" cx="-18" cy="5" r="5" fill="#b8322a"/>
    <circle class="flicker" cx="22" cy="28" r="5" fill="#ffd45e"/>
  </g>`;
}

function candle(x, y, delay) {
  return `
  <g transform="translate(${x} ${y})">
    <g class="float" style="animation-delay:-${delay}s">
      <rect x="-3" width="6" height="22" fill="#fff6dd" stroke="#3b2412"/>
      <ellipse class="flicker" cy="-7" rx="4" ry="8" fill="#ff9d1f"/>
    </g>
  </g>`;
}

/* ---------- Flying keys ---------- */
/*
 * The top of a key (1 to 7 loops) is its number.
 * The bottom (1, 2 or 3 teeth) is its place in the password.
 * Keys with no clear bottom are not part of it.
 */
const PASSWORD = "173";

/* `loops` rings spread around the top of the key, leaving room for the shaft. */
function keyTop(loops) {
  const step = loops > 1 ? Math.min(70, 270 / (loops - 1)) : 0;
  return repeat(loops, (i) => `
    <g transform="rotate(${i * step - (step * (loops - 1)) / 2})">
      <path d="M0 0 V-25"/><circle cy="-36" r="11"/>
    </g>`) + `<circle r="5"/>`;
}

/* 1, 2 or 3 teeth. With 0 the end just fades away. */
function keyEnd(teeth) {
  if (teeth) {
    return `<path d="M0 0 V102 ${repeat(teeth, (i) => `M0 ${100 - i * 15} h24 `)}"/>`;
  }
  return `
    <path d="M0 0 V68"/>
    <path d="M0 76 V80" opacity=".7"/><path d="M0 89 V91" opacity=".45"/>
    <circle cy="101" r="9" stroke="none" fill="#ffd45e" opacity=".4" filter="url(#glow)"/>`;
}

function flyingKey(x, y, delay, loops, teeth = 0) {
  return `
  <g class="key" data-number="${loops}" tabindex="0" role="button" aria-label="Flying key"
     transform="translate(${x} ${y})">
    <g class="float" style="animation-delay:-${delay}s; animation-duration:${2 + (delay % 2)}s">
      <circle class="flicker" cy="30" r="78" fill="url(#halo)"/>
      <g transform="translate(0 62) scale(.75)">
        <path class="flap-left"  d="M-4 0 C-30 -40 -65 -35 -70 -20 C-55 -20 -55 -8 -40 -8 C-42 2 -20 4 -4 0Z" fill="#eaf6ff" opacity=".85"/>
        <path class="flap-right" d="M4 0 C30 -40 65 -35 70 -20 C55 -20 55 -8 40 -8 C42 2 20 4 4 0Z" fill="#eaf6ff" opacity=".85"/>
      </g>
      <g class="metal" fill="none" stroke="#ffd45e" stroke-width="5" stroke-linecap="round">
        ${keyTop(loops)}
        ${keyEnd(teeth)}
      </g>
    </g>
  </g>`;
}

/* ---------- Station ---------- */
function traveller(x, y, coat, scarf, scale = 1) {
  return `
  <g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-14 0 L-10 -30 M14 0 L10 -30" stroke="#1d130c" stroke-width="9" stroke-linecap="round"/>
    <path d="M-25 -22 L-15 -85 Q0 -95 15 -85 L25 -22Z" fill="${coat}"/>
    <circle cy="-104" r="17" fill="#e7b98f"/>
    <path d="M-18 -108 Q0 -135 18 -108 Q0 -116 -18 -108Z" fill="#2c1b10"/>
    <path d="M-13 -86 Q0 -76 13 -86 M8 -82 L14 -52" stroke="${scarf}" stroke-width="8" fill="none"/>
  </g>`;
}

function trunk(x, y) {
  return `
  <g transform="translate(${x} ${y})" stroke="#1d130c" stroke-width="3">
    <rect x="-30" y="-38" width="60" height="38" rx="5" fill="#7a4a22"/>
    <path d="M-30 -25 H30 M-14 -38 V0 M14 -38 V0" fill="none"/>
  </g>`;
}

function carriage(x) {
  return `
  <g transform="translate(${x} 0)">
    <rect y="210" width="270" height="190" rx="14" fill="#8f1f1a" stroke="#2a0d0a" stroke-width="4"/>
    <rect y="196" width="270" height="22" rx="10" fill="#3a1410"/>
    ${repeat(4, (i) => `<rect x="${18 + i * 62}" y="240" width="46" height="66" rx="6" fill="#ffd97a" stroke="#d9a521" stroke-width="4"/>`)}
    <rect x="8" y="340" width="254" height="6" fill="#d9a521"/>
    <circle cx="55" cy="408" r="24" fill="#151515"/><circle cx="215" cy="408" r="24" fill="#151515"/>
  </g>`;
}

/* ---------- The rooms themselves ---------- */
const ROOMS = {
  myrtle: {
    title: "The Crying Girl's Bathroom",
    caption: "Sob... sob... Something is hissing near the sinks. Touch the little snake on the tap.",
    reveal: "Hssss... The sinks slide apart. The Chamber of Secrets is open!",
    art: `
      <rect width="1000" height="600" fill="#5f7c7a"/>
      ${repeat(11, (i) => `<path d="M${i * 100} 0 V430 M0 ${i * 45} H1000" stroke="#52706e" stroke-width="3"/>`)}
      <rect y="430" width="1000" height="170" fill="#3d4746"/>
      ${repeat(40, (i) => `<rect x="${(i % 10) * 100 + (Math.floor(i / 10) % 2) * 50}" y="${430 + Math.floor(i / 10) * 45}" width="50" height="45" fill="#566160"/>`)}
      ${[20, 860].map((x) => `
        <g transform="translate(${x} 110)" stroke="#2a1b10" stroke-width="4">
          <rect width="120" height="340" fill="#6b4a2c"/>
          <rect x="15" y="20" width="90" height="130" fill="none"/>
          <circle cx="100" cy="190" r="7" fill="#d9a521"/>
        </g>`).join("")}
      <!-- the way down, hidden behind the sinks -->
      <g class="chamber">
      <ellipse cx="500" cy="465" rx="130" ry="55" fill="#020403" stroke="#2f9e4c" stroke-width="6"/>
      <ellipse class="flicker" cx="500" cy="450" rx="100" ry="60" fill="#3fd06a" opacity=".35" filter="url(#mist)"/>
      <path d="M455 475 q20 -30 45 -8 t45 -12" fill="none" stroke="#5cff7a" stroke-width="7" stroke-linecap="round"/>
      </g>
      <g class="sink-left">${sinks(290)}</g>
      <g class="sink-right">${sinks(500)}
      </g>
      <g class="sink-left">
        <g class="action" data-action="open" tabindex="0" role="button" aria-label="Touch the snake on the tap">
          <circle class="flicker" cx="447" cy="262" r="34" fill="url(#halo)"/>
          <circle cx="447" cy="262" r="26" fill="#f3e4bb" stroke="#2c3a3a" stroke-width="3"/>
          <path d="M433 275 q22 4 18 -9 t-6 -14 q2 -10 16 -4" fill="none" stroke="#1f6b35" stroke-width="6" stroke-linecap="round"/>
        </g>
      </g>
      <ellipse cx="800" cy="540" rx="120" ry="24" fill="#8fc7e0" opacity=".55"/>
      ${ghost(820, 190)}`,
  },

  prefects: {
    title: "The Prefects' Bathroom",
    caption: "A golden egg that only screeches in the air... Touch it to dunk it in the bath and listen.",
    reveal: "Where mermaids swim and waters sleep, we hide the thing you love to keep. One hour to find it, no more time, so dive and follow this our rhyme.",
    speak: true,
    scream: true,
    art: `
      <rect width="1000" height="600" fill="#d8cdb8"/>
      <path d="M90 0 q40 180 -30 380 M300 0 q-30 120 40 260 M880 0 q-60 200 30 390 M660 260 q40 60 10 140" stroke="#b9ab92" stroke-width="4" fill="none"/>
      <!-- stained glass mermaid -->
      <path d="M380 300 V100 Q500 -10 620 100 V300Z" fill="#3f7fa6" stroke="#5b4636" stroke-width="12"/>
      <path d="M440 40 V300 M560 40 V300 M380 200 H620" stroke="#5b4636" stroke-width="3"/>
      <g class="sway">
        <path d="M485 190 Q480 250 540 262 Q565 265 585 235 L590 285 L545 275 Q465 285 462 190Z" fill="#3f9e66"/>
        <path d="M460 192 Q470 172 462 140 Q480 132 498 140 Q490 172 490 192Z" fill="#e7b98f"/>
        <path d="M462 148 Q471 164 480 150 Q489 164 498 148 L494 142 H466Z" fill="#8a4fb0"/>
        <path d="M464 145 Q440 165 448 195 M496 145 Q515 165 530 160" fill="none" stroke="#e7b98f" stroke-width="9" stroke-linecap="round"/>
        <circle cx="480" cy="120" r="22" fill="#e7b98f"/>
        <path d="M458 120 Q465 80 495 98 Q525 130 515 185 Q495 140 500 118 Q480 105 458 120Z" fill="#c9582a"/>
      </g>
      ${[160, 250, 750, 840].map((x, i) => candle(x, 190 + (i % 2) * 40, i * 0.6)).join("")}
      <!-- the bath -->
      <ellipse cx="500" cy="465" rx="410" ry="125" fill="#f4efe4" stroke="#8a7a68" stroke-width="6"/>
      <ellipse cx="500" cy="465" rx="355" ry="95" fill="#4ba3c7"/>
      ${[[130, 420], [220, 370], [780, 370], [870, 420]].map(([x, y], i) => `
        <g transform="translate(${x} ${y})">
          <path d="M0 40 V0 Q0 -18 ${i < 2 ? 34 : -34} -8" fill="none" stroke="#c89b2c" stroke-width="12" stroke-linecap="round"/>
          <circle cy="0" r="10" fill="${["#b8322a", "#2f6fd0", "#3f9e66", "#8a4fb0"][i]}"/>
        </g>`).join("")}
      ${repeat(60, (i) => `<circle cx="${180 + (i * 89) % 640}" cy="${430 + (i * 37) % 80}" r="${8 + (i * 7) % 16}" fill="${["#fff", "#f6d5ec", "#d8f0ff"][i % 3]}" opacity=".75"/>`)}
      ${repeat(9, (i) => `<text class="note" x="${300 + i * 50}" y="${430 + (i % 3) * 25}" font-size="44" fill="#1f4f7a" style="animation-delay:${i * 0.35}s">${i % 2 ? "♪" : "♫"}</text>`)}
      <!-- the golden egg -->
      <g transform="translate(820 505)">
        <g class="egg action" data-action="open" tabindex="0" role="button" aria-label="Dunk the golden egg">
          <circle class="flicker" r="75" fill="url(#halo)"/>
          <path d="M0 -55 C28 -55 40 -10 40 10 C40 38 22 52 0 52 C-22 52 -40 38 -40 10 C-40 -10 -28 -55 0 -55Z" fill="#e8b923" stroke="#7a5a10" stroke-width="4"/>
          <path d="M-38 0 Q0 18 38 0 M0 -55 V8 M-20 -35 q10 8 0 18 M20 -35 q-10 8 0 18" fill="none" stroke="#7a5a10" stroke-width="3"/>
          <circle cy="-60" r="7" fill="#e8b923" stroke="#7a5a10" stroke-width="3"/>
        </g>
      </g>`,
  },

  dormitories: {
    title: "Dormitories & Sleeping Halls",
    caption: "Everyone should be asleep... so who is that walking about? Shhh!",
    art: `
      <path class="ink-line" d="M20 20 H980 V580 H20Z M560 20 V240 M560 370 V580"/>
      <path class="ink-line" d="M32 32 H548 V240 M548 370 V568 H32 V32"/>
      <text class="map-text" x="290" y="70" text-anchor="middle" font-size="30">Dormitory</text>
      <text class="map-text" x="770" y="70" text-anchor="middle" font-size="30">Sleeping Hall</text>
      ${repeat(4, (i) => bed(70 + i * 125, 100))}
      ${repeat(4, (i) => bed(70 + i * 125, 420))}
      ${repeat(9, (i) => `
        <g transform="translate(${610 + (i % 3) * 120} ${110 + Math.floor(i / 3) * 150})">
          <rect width="55" height="100" rx="26" fill="#5b6f8c" opacity=".7" stroke="#3b2412" stroke-width="2.5"/>
          <circle cx="27" cy="22" r="13" fill="#f6ead0" stroke="#3b2412" stroke-width="2"/>
          <text class="zzz map-text" x="40" y="12" font-size="22" style="animation-delay:-${i % 3}s">z z</text>
        </g>`)}`,
    walkers: [
      {
        name: "Professor Snape",
        speed: 60,
        path: [[90, 310], [490, 300], [600, 300], [700, 245], [940, 245], [940, 395], [700, 395], [580, 320], [460, 355], [100, 360]],
      },
    ],
  },

  yulefeast: {
    title: "The Yule Feast",
    caption: "Headmistress Mahnaz welcomes the students. Let the feast begin!",
    art: `
      <path class="ink-line" d="M20 20 H980 V580 H20Z M32 32 H968 V568 H32Z"/>
      <rect x="340" y="120" width="320" height="56" rx="6" fill="#a8763f" stroke="#3b2412" stroke-width="3"/>
      <text class="map-text" x="500" y="156" text-anchor="middle" font-size="24">High Table</text>
      <rect x="170" y="300" width="660" height="80" rx="8" fill="#a8763f" stroke="#3b2412" stroke-width="3"/>
      ${repeat(9, (i) => `
        <g transform="translate(${215 + i * 71} 340)" stroke="#3b2412" stroke-width="2">
          <circle r="27" fill="#f6ead0"/>
          <circle r="14" fill="${["#b8662a", "#8c3b2e", "#d9a521", "#6d8b3f"][i % 4]}"/>
        </g>`)}
      ${tree(90, 130)}${tree(910, 130)}${tree(90, 480)}${tree(910, 480)}
      ${repeat(10, (i) => candle(190 + i * 70, i % 2 ? 62 : 88, i * 0.4))}
      ${snowfall}`,
    walkers: [
      { name: "Headmistress Mahnaz", speed: 30, path: [[410, 100], [590, 100]] },
      { name: "Mahtab", speed: 42, path: [[200, 270], [440, 270], [440, 235], [200, 235]] },
      { name: "Arya",   speed: 36, path: [[800, 270], [560, 270], [560, 235], [800, 235]] },
      { name: "Behnam", speed: 38, path: [[440, 430], [200, 430], [200, 500], [440, 500]] },
      { name: "Kimia",  speed: 45, path: [[560, 430], [800, 430], [800, 500], [560, 500]] },
    ],
  },

  keyroom: {
    title: "The Room of Flying Keys",
    caption: "Hundreds of keys! Can you find the right ones to create the password for the next door?",
    puzzle: true,
    riddle: "Each crown keeps a number. Each foot knows its turn. Those with no true footing never join the line.",
    art: `
      <rect width="1000" height="600" fill="#1b1a2b"/>
      ${repeat(84, (i) => `<rect x="${(i % 12) * 90 - (Math.floor(i / 12) % 2) * 45}" y="${Math.floor(i / 12) * 90}" width="86" height="86" rx="6" fill="#252439"/>`)}
      <path d="M420 600 V420 Q500 330 580 420 V600Z" fill="#6b4424" stroke="#c9a05a" stroke-width="8"/>
      <circle cx="550" cy="500" r="9" fill="#ffd45e"/>
      ${flyingKey(150, 90, 0, 5)}
      ${flyingKey(500, 85, 1.7, 3, 3)}
      ${flyingKey(850, 90, 2.2, 6)}
      ${flyingKey(320, 240, 0.9, 1, 1)}
      ${flyingKey(680, 240, 0.4, 4)}
      ${flyingKey(150, 420, 2.6, 7, 2)}
      ${flyingKey(850, 420, 3.1, 2)}
      <rect class="lights-up" width="1000" height="600" fill="#000"/>`,
  },

  express: {
    title: "The Hogwarts Express",
    caption: "All aboard! The train leaves from Platform 9¾.",
    art: `
      <rect width="1000" height="600" fill="#33456b"/>
      <circle cx="110" cy="90" r="42" fill="#fff3c4"/>
      ${repeat(3, (i) => `<circle class="puff" cx="795" cy="125" r="28" fill="#e8e8ee" style="animation-delay:${i * 1.3}s"/>`)}
      ${carriage(30)}${carriage(312)}
      <g stroke="#2a0d0a" stroke-width="4">
        <rect x="600" y="200" width="120" height="200" rx="10" fill="#8f1f1a"/>
        <rect x="590" y="186" width="140" height="24" rx="8" fill="#151515"/>
        <rect x="715" y="260" width="200" height="140" rx="50" fill="#a5241d"/>
        <path d="M778 262 L770 160 H822 L814 262Z" fill="#151515"/>
        <path d="M915 385 L975 430 H880Z" fill="#151515"/>
        <rect x="625" y="235" width="68" height="60" rx="6" fill="#ffd97a"/>
      </g>
      <circle cx="925" cy="300" r="16" fill="#ffe89a" filter="url(#glow)"/>
      <circle cx="660" cy="400" r="36" fill="#151515"/><circle cx="760" cy="405" r="30" fill="#151515"/><circle cx="850" cy="405" r="30" fill="#151515"/>
      <text x="765" y="345" text-anchor="middle" font-size="20" fill="#ffd97a" class="title-font">HOGWARTS EXPRESS</text>
      <rect y="430" width="1000" height="8" fill="#777"/>
      <rect y="438" width="1000" height="162" fill="#8a7a68"/>
      <rect y="438" width="1000" height="12" fill="#e9d6a8"/>
      <g transform="translate(70 100)">
        <rect x="-10" y="-35" width="210" height="52" rx="8" fill="#f3e4bb" stroke="#3b2412" stroke-width="4"/>
        <text x="95" y="0" text-anchor="middle" font-size="28" class="map-text">Platform 9¾</text>
      </g>
      ${traveller(100, 560, "#2b2b33", "#b8322a", 1.1)}${trunk(165, 565)}
      ${traveller(270, 530, "#3d2f55", "#d9a521")}
      ${traveller(315, 545, "#6b2f2f", "#d9a521", 0.75)}${trunk(370, 550)}
      ${traveller(520, 570, "#243b2e", "#3f9e66", 1.15)}
      <g transform="translate(590 535)" stroke="#1d130c" stroke-width="2">
        <path d="M-22 0 V-30 Q0 -60 22 -30 V0Z" fill="none" stroke-width="3"/>
        <ellipse cy="-18" rx="11" ry="16" fill="#fff"/>
        <circle cx="-4" cy="-24" r="2"/><circle cx="4" cy="-24" r="2"/>
      </g>${trunk(590, 573)}
      ${traveller(730, 545, "#1f3050", "#2f6fd0")}
      ${traveller(880, 575, "#4a3a22", "#e6c229", 1.1)}${trunk(945, 578)}
      ${snowfall}`,
  },
};

/* Shared SVG effects used by the rooms. */
const ROOM_DEFS = `
  <defs>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="mist" x="-50%" y="-100%" width="200%" height="300%">
      <feGaussianBlur stdDeviation="30"/>
    </filter>
    <radialGradient id="halo">
      <stop offset="0" stop-color="#ffe9a0" stop-opacity=".7"/>
      <stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
