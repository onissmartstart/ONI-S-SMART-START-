/* Accessible, reliable interface and activity sounds for ONI'S Smart Start. */
(function () {
  if (window.__smartStartSoundsLoaded) return;
  window.__smartStartSoundsLoaded = true;

  let enabled = true;
  let audioContext = null;
  let masterGain = null;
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
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(audioContext.destination);
      return audioContext;
    } catch (_) {
      audioContext = null;
      masterGain = null;
      return null;
    }
  }

  // Call resume directly from the user's gesture to satisfy browser autoplay rules.
  function unlockAudio() {
    const context = getContext();
    if (!context) return null;
    if (context.state === "suspended" || context.state === "interrupted") {
      try {
        const resumePromise = context.resume();
        if (resumePromise && typeof resumePromise.catch === "function") {
          resumePromise.catch(() => {});
        }
      } catch (_) {}
    }
    return context;
  }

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
    if (run !== soundRun || !masterGain || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime + delay;
    oscillator.type = wave || "sine";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
    gain.gain.setTargetAtTime(0.0001, startAt + duration * 0.72, Math.max(0.012, duration * 0.12));
    oscillator.connect(gain);
    gain.connect(masterGain);
    activeNodes.add(oscillator);
    oscillator.onended = () => {
      activeNodes.delete(oscillator);
      try { oscillator.disconnect(); gain.disconnect(); } catch (_) {}
    };
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.06);
  }

  function playSequence(notes) {
    if (!enabled) return;
    const context = unlockAudio();
    if (!context || context.state !== "running") return;
    const run = stopPreviousSounds();
    notes.forEach(note => playTone(context, run, ...note));
  }

  const soundPatterns = {
    click: [[560, 0.045, 0.035, 0, "sine"]],
    correct: [
      [660, 0.12, 0.065, 0, "sine"],
      [880, 0.16, 0.075, 0.11, "sine"]
    ],
    wrong: [
      [260, 0.12, 0.060, 0, "triangle"],
      [195, 0.15, 0.055, 0.12, "triangle"]
    ]
  };

  window.smartStartPlaySound = function (type) {
    if (soundPatterns[type]) playSequence(soundPatterns[type]);
  };

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "sound-toggle";
  toggle.textContent = enabled ? "Sound on" : "Sound off";
  toggle.setAttribute("aria-label", "Toggle interface sounds");
  toggle.setAttribute("aria-pressed", String(enabled));
  Object.assign(toggle.style, {
    position: "fixed", right: "14px", bottom: "14px", zIndex: "9999",
    border: "1px solid #d8e5f1", borderRadius: "999px", padding: "9px 13px",
    background: "#fff", color: "#24445f",
    font: "600 13px system-ui, sans-serif",
    boxShadow: "0 2px 10px rgba(30,60,90,.16)", cursor: "pointer",
    touchAction: "manipulation"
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
    if (now - lastClickAt < 100) return;
    lastClickAt = now;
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