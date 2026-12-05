"use client";

import { useEffect, useRef } from "react";
import {
  bootValleyEngine,
  type AudioStoreHook,
  type BootedValley,
  type ValleyInstance,
} from "@/lib/valleyEngine";

interface ValleyCanvasProps {
  onLoaded: () => void;
  onIntroDone: () => void;
  onEngineReady: (
    valley: ValleyInstance | null,
    audioStore: AudioStoreHook | null
  ) => void;
}

export function ValleyCanvas({
  onLoaded,
  onIntroDone,
  onEngineReady,
}: ValleyCanvasProps) {
  const valleyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = valleyRef.current;
    if (!container) return;

    let cancelled = false;
    let bootedInstance: BootedValley | null = null;

    bootValleyEngine(container, onLoaded, onIntroDone).then((booted) => {
      if (cancelled) {
        booted.dispose();
        return;
      }
      bootedInstance = booted;
      onEngineReady(booted.valley, booted.audioStore);
    });

    return () => {
      cancelled = true;
      bootedInstance?.dispose();
      onEngineReady(null, null);
    };
  }, [onEngineReady, onIntroDone, onLoaded]);

  return (
    <div id="valley" ref={valleyRef} aria-hidden="true">
      <div className="js-canvas-container" />
    </div>
  );
}
