// Create Audio Context
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// DOM elements
const bpmSlider = document.getElementById("bpm");
const bpmValue = document.getElementById("bpmValue");
const toggleBtn = document.getElementById("toggle");
const visual = document.getElementById("visual");

// State
let isPlaying = false;
let currentBeat = 0;
let nextNoteTime = 0;
let timerID;

// Metronome settings
let bpm = 120;
const beatsPerBar = 4;
const lookahead = 25;        // ms (scheduler interval)
const scheduleAheadTime = 0.1; // seconds

// Convert BPM to seconds per beat
function secondsPerBeat() {
  return 60 / bpm;
}

// Play click sound
function playClick(accent = false) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.frequency.value = accent ? 1000 : 800;
  gain.gain.value = 0.3;

  osc.connect(gain);
  gain.connect(audioContext.destination);

  osc.start();
  osc.stop(audioContext.currentTime + 0.05);
}

// Schedule beats accurately using Web Audio timing
function scheduler() {
  while (nextNoteTime < audioContext.currentTime + scheduleAheadTime) {
    const isAccent = currentBeat % beatsPerBar === 0;

    playClick(isAccent);
    flash(isAccent);

    nextNoteTime += secondsPerBeat();
    currentBeat++;
  }
}

// Visual sync
function flash(accent) {
  visual.classList.remove("active", "accent");
  visual.classList.add(accent ? "accent" : "active");

  setTimeout(() => {
    visual.classList.remove("active", "accent");
  }, 100);
}

// Start metronome
function start() {
  isPlaying = true;
  currentBeat = 0;
  nextNoteTime = audioContext.currentTime;
  timerID = setInterval(scheduler, lookahead);
  toggleBtn.textContent = "Stop";
}

// Stop metronome
function stop() {
  isPlaying = false;
  clearInterval(timerID);
  toggleBtn.textContent = "Start";
}

// UI events
toggleBtn.addEventListener("click", () => {
  if (!isPlaying) {
    audioContext.resume();
    start();
  } else {
    stop();
  }
});

bpmSlider.addEventListener("input", () => {
  bpm = bpmSlider.value;
  bpmValue.textContent = `${bpm} BPM`;
});
