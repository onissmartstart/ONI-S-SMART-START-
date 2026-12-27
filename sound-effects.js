/* Reliable, lightweight interface and activity sounds for ONI'S Smart Start. */
(function () {
  if (window.__smartStartSoundsLoaded) return;
  window.__smartStartSoundsLoaded = true;

  let enabled = true;
  let audioContext = null;
  let lastClickAt = 0;
  let soundRun = 0;
  const activeNodes = new Set();

  try {
    enabled = localStorage.getItem("smartstart-sounds") !== "off";
  } catch (_) {}

  function getContext() {
    if (audioContext) return audioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioContext = new AudioContextClass();
      return audioContext;
    } catch (_) {
      return null;
    }
  }

  async function unlockAudio() {
    const context = getContext();
    if (!context) return null;
    try {
      if (context.state !== "running") await context.resume();
      return context.state === "running" ? context : null;
    } catch (_) {
      return null;
    }
  }

  // Unlock/resume during a real user gesture. This avoids scheduling tones
  // against a suspended AudioContext on mobile browsers.
  document.addEventListener("pointerdown", unlockAudio, { capture: true, passive: true });
  document.addEventListener("keydown", unlockAudio, { capture: true });

  function stopPreviousSounds() {
    soundRun += 1;
    for (const node of activeNodes) {
      try { node.stop(); } catch (_) {}
    }
    activeNodes.clear();
    return soundRun;
  }

  function playTone(context, run, frequency, duration, volume, delay, wave) {
    if (run !== soundRun) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime + delay;
    oscillator.type = wave || "sine";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    activeNodes.add(oscillator);
    oscillator.onended = () => {
      activeNodes.delete(oscillator);
      try { oscillator.disconnect(); gain.disconnect(); } catch (_) {}
    };
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  async function playSequence(notes) {
    if (!enabled) return;
    const run = stopPreviousSounds();
    const context = await unlockAudio();
    if (!context || !enabled || run !== soundRun) return;
    notes.forEach(note => playTone(context, run, ...note));
  }

  const soundPatterns = {
    click: [[520, 0.028, 0.009, 0, "sine"]],
    correct: [
      [660, 0.085, 0.021, 0, "sine"],
      [880, 0.11, 0.019, 0.085, "sine"]
    ],
    wrong: [
      [260, 0.085, 0.018, 0, "triangle"],
      [195, 0.10, 0.016, 0.09, "triangle"]
    ]
  };

  window.smartStartPlaySound = function (type) {
    const pattern = soundPatterns[type];
    if (pattern) playSequence(pattern);
  };

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "sound-toggle";
  toggle.textContent = enabled ? "Sound on" : "Sound off";
  toggle.setAttribute("aria-label", "Toggle interface sounds");
  toggle.setAttribute("aria-pressed", String(enabled));
  Object.assign(toggle.style, {
    position: "fixed", right: "14px", bottom: "14px", zIndex: "9999",
    border: "1px solid #d8e5f1", borderRadius: "999px", padding: "8px 12px",
    background: "#fff", color: "#24445f",
    font: "600 12px system-ui, sans-serif",
    boxShadow: "0 2px 10px rgba(30,60,90,.12)", cursor: "pointer"
  });

  toggle.addEventListener("click", () => {
    enabled = !enabled;
    try { localStorage.setItem("smartstart-sounds", enabled ? "on" : "off"); } catch (_) {}
    toggle.textContent = enabled ? "Sound on" : "Sound off";
    toggle.setAttribute("aria-pressed", String(enabled));
    if (enabled) playSequence(soundPatterns.correct);
    else stopPreviousSounds();
  });

  function playInterfacePress(event) {
    if (!enabled || !(event.target instanceof Element)) return;
    const element = event.target.closest("button, a, [role='button'], summary");
    if (!element || element === toggle || element.disabled ||
        element.getAttribute("aria-disabled") === "true" ||
        element.matches(".option-button, .check-answer")) return;
    const now = performance.now();
    if (now - lastClickAt < 90) return;
    lastClickAt = now;
    // Start on pointer/key press, before navigation or form submission can unload the page.
    playSequence(soundPatterns.click);
  }

  document.addEventListener("pointerdown", playInterfacePress, { capture: true, passive: true });
  document.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") playInterfacePress(event);
  }, { capture: true });

  function addToggle() {
    if (document.body && !document.querySelector(".sound-toggle")) {
      document.body.append(toggle);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addToggle, { once: true });
  } else {
    addToggle();
  }
})();