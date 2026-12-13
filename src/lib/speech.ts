"use client";

/**
 * Read a line aloud with the browser's built-in voices (speechSynthesis).
 * Runs on the device in most browsers and needs no account or key.
 */
export function speak(text: string, rate = 1) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[↗↘_·/]/g, (c) => (c === "_" ? " " : c === "/" ? ", " : " ")));
  u.lang = "en-US";
  const voice =
    synth.getVoices().find((v) => v.lang === "en-US" && v.localService) ??
    synth.getVoices().find((v) => v.lang.startsWith("en"));
  if (voice) u.voice = voice;
  u.rate = rate;
  synth.speak(u);
  return true;
}

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
