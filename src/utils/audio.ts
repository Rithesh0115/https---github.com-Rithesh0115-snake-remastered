/**
 * Web Audio API sound synthesis for the Nokia Snake game.
 *
 * All sounds are generated programmatically — no external audio files.
 * Creates authentic retro beep/buzz sounds reminiscent of Nokia phones.
 */

// ─── Audio Context Management ────────────────────────────────────────────────

let audioContext: AudioContext | null = null;

/**
 * Get or create the AudioContext.
 * Must be called after a user gesture (click/key) to comply with autoplay policies.
 */
export function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

// ─── Sound Generation Helpers ────────────────────────────────────────────────

/**
 * Play a simple tone with the given parameters.
 */
function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'square',
  volume: number = 0.15,
): void {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Quick attack, sustain, then fade out
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Audio not available — silently fail
  }
}

/**
 * Play a sequence of tones with timing.
 */
function playToneSequence(
  tones: Array<{ freq: number; duration: number; delay: number }>,
  type: OscillatorType = 'square',
  volume: number = 0.15,
): void {
  try {
    const ctx = getAudioContext();

    for (const tone of tones) {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(tone.freq, ctx.currentTime + tone.delay);

      gainNode.gain.setValueAtTime(0, ctx.currentTime + tone.delay);
      gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + tone.delay + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + tone.delay + tone.duration);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime + tone.delay);
      oscillator.stop(ctx.currentTime + tone.delay + tone.duration);
    }
  } catch {
    // Audio not available — silently fail
  }
}

// ─── Game Sound Effects ──────────────────────────────────────────────────────

/**
 * Short ascending beep — played when eating food.
 */
export function playEatSound(): void {
  playToneSequence([
    { freq: 600, duration: 0.05, delay: 0 },
    { freq: 900, duration: 0.08, delay: 0.05 },
  ], 'square', 0.12);
}

/**
 * Descending buzz — played on death.
 */
export function playDieSound(): void {
  playToneSequence([
    { freq: 400, duration: 0.1, delay: 0 },
    { freq: 300, duration: 0.1, delay: 0.1 },
    { freq: 200, duration: 0.15, delay: 0.2 },
    { freq: 100, duration: 0.2, delay: 0.35 },
  ], 'sawtooth', 0.15);
}

/**
 * Subtle tick — optional move sound.
 */
export function playMoveSound(): void {
  playTone(200, 0.02, 'square', 0.03);
}

/**
 * Click sound — for menu navigation.
 */
export function playMenuSelectSound(): void {
  playTone(800, 0.04, 'square', 0.1);
}

/**
 * Level up sound — ascending arpeggio.
 */
export function playLevelUpSound(): void {
  playToneSequence([
    { freq: 523, duration: 0.08, delay: 0 },     // C5
    { freq: 659, duration: 0.08, delay: 0.08 },   // E5
    { freq: 784, duration: 0.08, delay: 0.16 },   // G5
    { freq: 1047, duration: 0.15, delay: 0.24 },  // C6
  ], 'square', 0.12);
}

/**
 * Nokia-style startup tune (simplified Nokia tune).
 */
export function playStartupSound(): void {
  playToneSequence([
    { freq: 659, duration: 0.12, delay: 0.0 },   // E5
    { freq: 587, duration: 0.12, delay: 0.15 },   // D5
    { freq: 370, duration: 0.24, delay: 0.30 },   // F#4
    { freq: 415, duration: 0.24, delay: 0.55 },   // G#4
    { freq: 554, duration: 0.12, delay: 0.80 },   // C#5
    { freq: 494, duration: 0.12, delay: 0.95 },   // B4
    { freq: 330, duration: 0.24, delay: 1.10 },   // E4
    { freq: 370, duration: 0.24, delay: 1.35 },   // F#4
    { freq: 494, duration: 0.12, delay: 1.60 },   // B4
    { freq: 440, duration: 0.12, delay: 1.75 },   // A4
    { freq: 277, duration: 0.24, delay: 1.90 },   // C#4
    { freq: 330, duration: 0.24, delay: 2.15 },   // E4
    { freq: 440, duration: 0.48, delay: 2.40 },   // A4
  ], 'square', 0.1);
}

/**
 * Achievement unlocked sound.
 */
export function playAchievementSound(): void {
  playToneSequence([
    { freq: 880, duration: 0.08, delay: 0 },
    { freq: 1047, duration: 0.08, delay: 0.1 },
    { freq: 1319, duration: 0.15, delay: 0.2 },
    { freq: 1568, duration: 0.2, delay: 0.35 },
  ], 'square', 0.12);
}
