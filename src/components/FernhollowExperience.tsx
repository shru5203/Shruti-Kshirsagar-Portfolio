"use client";

import { useCallback, useRef, useState } from "react";
import type { AudioStoreHook, ValleyInstance } from "@/lib/valleyEngine";
import { BottomCorner } from "./BottomCorner";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Loader } from "./Loader";
import { ValleyCanvas } from "./ValleyCanvas";

export function FernhollowExperience() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isUiVisible, setIsUiVisible] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const introShownRef = useRef(false);
  const valleyInstanceRef = useRef<ValleyInstance | null>(null);
  const audioStoreRef = useRef<AudioStoreHook | null>(null);

  const handleLoaded = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const handleIntroDone = useCallback(() => {
    if (!introShownRef.current) {
      introShownRef.current = true;
      setIsUiVisible(true);
    }
  }, []);

  const handleEngineReady = useCallback(
    (valley: ValleyInstance | null, audioStore: AudioStoreHook | null) => {
      valleyInstanceRef.current = valley;
      audioStoreRef.current = audioStore;
    },
    []
  );

  const handleToggleSound = useCallback(() => {
    const getAudioStore = audioStoreRef.current;
    if (!getAudioStore) return;
    const state = getAudioStore();
    if (!state.isInitialized) return;
    const muted = state.toggleMute();
    setIsSoundOn(!muted);
  }, []);

  const handleArrowEnter = useCallback(() => {
    valleyInstanceRef.current?.startHoverTransition();
  }, []);

  const handleArrowLeave = useCallback(() => {
    valleyInstanceRef.current?.stopHoverTransition();
  }, []);

  return (
    <div className="valley-experience">
      <ValleyCanvas
        onLoaded={handleLoaded}
        onIntroDone={handleIntroDone}
        onEngineReady={handleEngineReady}
      />

      <div className={isUiVisible ? "ui on" : "ui"} id="ui">
        <Header />
        <Hero
          onArrowEnter={handleArrowEnter}
          onArrowLeave={handleArrowLeave}
        />
        <BottomCorner
          isSoundOn={isSoundOn}
          onToggleSound={handleToggleSound}
        />
      </div>

      <Loader isGone={isLoaded} />
    </div>
  );
}
