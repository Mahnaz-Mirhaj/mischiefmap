/* The map, the six doors, and the spells. */

const $ = (id) => document.getElementById(id);

/* Where each door sits on the map. x and y are the centre of the door. */
const DOORS = [
  { room: "keyroom",     x: 340, y: 120, label: ["Room of Keys"] },
  { room: "express",     x: 660, y: 120, label: ["Hogwarts Express"] },
  { room: "prefects",    x: 110, y: 340, label: ["Prefects'", "Bathroom"] },
  { room: "myrtle",      x: 890, y: 340, label: ["Girls'", "Bathroom"] },
  { room: "dormitories", x: 340, y: 560, label: ["Dormitories"] },
  { room: "yulefeast",   x: 660, y: 560, label: ["Yule Feast"] },
];

function drawDoor({ room, x, y, label }) {
  const text = label.map((line, i) =>
    `<text class="map-text" x="0" y="${72 + i * 24}" text-anchor="middle" font-size="24">${line}</text>`).join("");

  return `
  <g class="door" data-room="${room}" transform="translate(${x} ${y})"
     tabindex="0" role="button" aria-label="Open the door: ${ROOMS[room].title}">
    <rect x="-75" y="-70" width="150" height="${label.length * 24 + 145}" fill="transparent"/>
    <path class="wood" d="M-40 50 V-20 Q-40 -60 0 -60 Q40 -60 40 -20 V50Z"/>
    <path d="M-20 50 V-48 M0 50 V-60 M20 50 V-48" stroke="#3b2412" stroke-width="1.5" fill="none"/>
    <circle cx="24" cy="8" r="6" fill="#ffd45e" stroke="#3b2412" stroke-width="2"/>
    <path class="ink-line" d="M-50 50 H50"/>
    ${text}
  </g>`;
}

function drawMap() {
  $("map").innerHTML = `
    <!-- outer castle walls -->
    <path class="ink-line" d="M10 10 H990 V690 H10Z M20 20 H980 V680 H20Z"/>

    <!-- corner towers -->
    ${[[85, 100], [915, 100], [85, 600], [915, 600]].map(([x, y]) => `
      <circle class="ink-line" cx="${x}" cy="${y}" r="55"/>
      <circle class="ink-line" cx="${x}" cy="${y}" r="42" stroke-dasharray="10 7"/>
      <path class="ink-line" d="M${x - 30} ${y} H${x + 30} M${x} ${y - 30} V${y + 30}"/>`).join("")}

    <!-- great hall and the passages leading to the doors -->
    <path class="ink-line" d="M260 240 H305 V205 M375 205 V240 H625 V205 M695 205 V240 H740 V310 H840
                              M840 390 H740 V440 H695 V500 M625 500 V440 H375 V500 M305 500 V440 H260 V390 H160
                              M160 310 H260 V240"/>
    <text class="map-text" x="500" y="285" text-anchor="middle" font-size="34">The Great Hall</text>
    <text class="map-text" x="500" y="415" text-anchor="middle" font-size="20">✦ I am up to no good ✦</text>

    ${DOORS.map(drawDoor).join("")}`;

  for (const door of document.querySelectorAll(".door")) {
    door.addEventListener("click", () => openRoom(door.dataset.room));
    door.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openRoom(door.dataset.room);
      }
    });
  }
}

/* ---------- Showing and hiding ---------- */
let stopMapWalkers = null;
let stopRoomWalkers = null;
let openedDoor = null;

function showMap() {
  if (!$("mapScreen").hidden) return;
  $("intro").hidden = true;
  $("mapScreen").hidden = false;
  stopMapWalkers = startWalkers($("map"), [
    { name: "Mr. Filch", speed: 35, path: [[310, 340], [690, 340], [690, 375], [310, 375]] },
  ]);
  // Footprints must never block a click on a door.
  $("map").lastElementChild.style.pointerEvents = "none";
}

function hideMap() {
  if ($("mapScreen").hidden) return;
  closeTrial();
  closeRoom();
  setUnlocked(false); // reset the key puzzle for the next guests
  stopMapWalkers?.();
  $("mapScreen").hidden = true;
  $("intro").hidden = false;
  $("spellInput").value = "";
}

/* ---------- The password puzzle ---------- */
let unlocked = false;

function setUnlocked(value) {
  unlocked = value;
}

function showPuzzle(message = "") {
  $("passwordInput").value = unlocked ? PASSWORD : "";
  $("puzzleMessage").textContent = unlocked ? "Correct! Now open the green box." : message;
}

/* ---------- The chess trial parchment ---------- */
function openTrial() {
  $("trial").hidden = false;
  $("trialCard").scrollTop = 0;
  $("trialCard").focus({ preventScroll: true });
}

function closeTrial() {
  if ($("trial").hidden) return;
  $("trial").hidden = true;
  $("passwordInput").focus();
}

$("closeTrial").addEventListener("click", closeTrial);
$("trial").addEventListener("click", (event) => {
  if (event.target === $("trial")) closeTrial(); // click outside the parchment
});

$("passwordForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("passwordInput").value.trim() === PASSWORD) setUnlocked(true);
  showPuzzle(unlocked ? "" : "Wrong password! Look at the keys again.");
  if (unlocked) openTrial();
});

/* ---------- Things to touch inside a room ---------- */
let currentRoom = null;

/* The golden egg's screech, made by the browser (no sound file needed). */
let scream = null;

function startScream() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  scream = new AudioContext();

  const volume = scream.createGain();
  volume.gain.value = 0.08;
  volume.connect(scream.destination);

  const wobble = scream.createOscillator(); // makes the pitch waver
  const depth = scream.createGain();
  wobble.frequency.value = 9;
  depth.gain.value = 220;
  wobble.connect(depth);
  wobble.start();

  for (const pitch of [950, 1310, 1870]) {
    const voice = scream.createOscillator();
    voice.type = "sawtooth";
    voice.frequency.value = pitch;
    depth.connect(voice.frequency);
    voice.connect(volume);
    voice.start();
  }
}

function stopScream() {
  scream?.close();
  scream = null;
}

/* A snake's hiss: filtered noise that swells and fades. */
let hiss = null;

function startHiss() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  hiss = new AudioContext();

  const noise = hiss.createBuffer(1, hiss.sampleRate * 2, hiss.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = hiss.createBufferSource();
  source.buffer = noise;
  source.loop = true;

  const filter = hiss.createBiquadFilter(); // keep only the sharp "sss" part
  filter.type = "highpass";
  filter.frequency.value = 4500;

  const volume = hiss.createGain();
  volume.gain.value = 0.15;
  const swell = hiss.createOscillator(); // one hiss about every two seconds
  const depth = hiss.createGain();
  swell.frequency.value = 0.5;
  depth.gain.value = 0.15;
  swell.connect(depth);
  depth.connect(volume.gain);

  source.connect(filter);
  filter.connect(volume);
  volume.connect(hiss.destination);
  source.start();
  swell.start();
}

function stopHiss() {
  hiss?.close();
  hiss = null;
}

function useAction() {
  stopScream();
  $("roomSvg").classList.add("revealed");
  $("roomCaption").textContent = currentRoom.reveal;
  if (currentRoom.speak && window.speechSynthesis) {
    speechSynthesis.cancel();
    const song = new SpeechSynthesisUtterance(currentRoom.reveal);
    song.lang = "en-GB";
    song.rate = 0.8;
    song.pitch = 1.6;
    speechSynthesis.speak(song);
  }
}

function touch(target) {
  if (!target.closest("[data-action]")) return false;
  useAction();
  return true;
}

$("roomSvg").addEventListener("click", (event) => touch(event.target));
$("roomSvg").addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && touch(event.target)) event.preventDefault();
});

function openRoom(name) {
  const room = ROOMS[name];
  stopRoomWalkers?.();
  window.speechSynthesis?.cancel();
  currentRoom = room;
  $("roomSvg").classList.remove("revealed");
  if ($("room").hidden) openedDoor = document.activeElement;
  $("roomTitle").textContent = room.title;
  $("roomCaption").textContent = room.caption;
  $("roomSvg").innerHTML = ROOM_DEFS + room.art;
  stopRoomWalkers = room.walkers ? startWalkers($("roomSvg"), room.walkers) : null;
  $("puzzle").hidden = !room.puzzle;
  if (room.puzzle) {
    $("riddle").textContent = room.riddle;
    showPuzzle();
  }
  stopScream();
  if (room.scream) startScream();
  stopHiss();
  if (room.hiss) startHiss();
  $("room").hidden = false;
  $("closeRoom").focus();
}

function closeRoom() {
  if ($("room").hidden) return;
  stopScream();
  stopHiss();
  window.speechSynthesis?.cancel();
  stopRoomWalkers?.();
  stopRoomWalkers = null;
  $("room").hidden = true;
  $("roomSvg").innerHTML = "";
  openedDoor?.focus?.();
}

/* ---------- Spells ---------- */
function castSpell(words) {
  const said = words.toLowerCase();
  if (/mischief\s+manage/.test(said)) {
    hideMap();
    return true;
  }
  if (/solemnly\s+swear|up\s+to\s+no\s+good/.test(said)) {
    showMap();
    return true;
  }
  return false;
}

$("spellForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!castSpell($("spellInput").value)) {
    $("status").textContent = "Nothing happens... those are not the words.";
  }
});

/* ---------- Voice (free, built into Chrome, Edge and Safari) ---------- */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let listening = false;

if (!Recognition) {
  $("listenBtn").hidden = true;
  $("status").textContent = "This browser cannot hear spells. Write it below, or use Chrome.";
} else {
  const recognition = new Recognition();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let words = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      words += event.results[i][0].transcript + " ";
    }
    if (!castSpell(words) && $("mapScreen").hidden) {
      $("status").textContent = `I heard: “${words.trim()}”`;
    }
  };

  recognition.onerror = (event) => {
    if (event.error === "no-speech") return; // just silence, keep listening
    listening = false;
    $("status").textContent = event.error === "not-allowed"
      ? "Please allow the microphone, then tap your wand again."
      : "The magic could not hear you. Tap your wand again, or write the spell.";
  };

  // The browser stops listening after a while, so start again.
  recognition.onend = () => {
    if (listening) recognition.start();
  };

  $("listenBtn").addEventListener("click", () => {
    if (listening) return;
    listening = true;
    recognition.start();
    $("status").textContent = "Listening... speak your spell!";
  });
}

$("hideBtn").addEventListener("click", hideMap);
$("closeRoom").addEventListener("click", closeRoom);
$("room").addEventListener("click", (event) => {
  if (event.target === $("room")) closeRoom(); // click outside the card
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if ($("trial").hidden) closeRoom();
  else closeTrial();
});

drawMap();
