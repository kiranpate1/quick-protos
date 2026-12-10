"use client";

import { useEffect, useRef, useState } from "react";

type ListeningState = "idle" | "starting" | "listening" | "error";

export default function Home() {
  const [status, setStatus] = useState<ListeningState>("idle");
  const [error, setError] = useState("");
  const screenRef = useRef<HTMLElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      cleanupRef.current?.();
    };
  }, []);

  async function startListening() {
    const request = ++requestRef.current;
    setStatus("starting");
    setError("");
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      context = new AudioContext();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      const samples = new Float32Array(analyser.fftSize);
      let frame = 0;
      let level = 0;

      const update = () => {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        const target = Math.min(1, Math.sqrt(sum / samples.length) * 7);
        level += (target - level) * (target > level ? 0.18 : 0.045);
        screenRef.current?.style.setProperty("--voice-level", level.toFixed(3));
        frame = requestAnimationFrame(update);
      };

      cleanupRef.current = () => {
        cancelAnimationFrame(frame);
        source.disconnect();
        stream?.getTracks().forEach((track) => track.stop());
        void context?.close();
        screenRef.current?.style.setProperty("--voice-level", "0");
      };
      update();
      setStatus("listening");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (context) void context.close();
      if (request !== requestRef.current) return;
      setError(
        "Microphone unavailable. Check your browser permissions and try again.",
      );
      setStatus("error");
    }
  }

  function stopListening() {
    requestRef.current += 1;
    cleanupRef.current?.();
    cleanupRef.current = null;
    setStatus("idle");
  }

  return (
    <div className="app-shell">
      <main
        ref={screenRef}
        className="voice-screen"
        data-listening={status === "listening"}
      >
        <div className="glow glow-blue" aria-hidden="true" />
        <div className="glow glow-warm" aria-hidden="true" />
        <div className="voice-controls">
          {error && (
            <p className="voice-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="voice-button"
            type="button"
            disabled={status === "starting"}
            onClick={status === "listening" ? stopListening : startListening}
          >
            <span className="voice-indicator" aria-hidden="true" />
            {status === "starting"
              ? "Connecting"
              : status === "listening"
                ? "Stop listening"
                : "Start listening"}
          </button>
        </div>
      </main>
    </div>
  );
}
