import { ValleyAudioStore } from "./valley/audio";
import { ValleyScene } from "./valley/ValleyScene";

export interface ValleyInstance {
  startHoverTransition: () => void;
  stopHoverTransition: () => void;
  destroy?: () => void;
}

export interface AudioStoreState {
  isInitialized: boolean;
  initAudio: () => void;
  toggleMute: () => boolean;
}

export type AudioStoreHook = () => AudioStoreState;

interface ValleyConstructor {
  new (
    container: HTMLElement,
    onLoaded: () => void,
    onIntroDone: () => void
  ): ValleyInstance;
}

declare global {
  interface Window {
    webpackChunk_N_E?: unknown[];
    __req?: (moduleId: number) => unknown;
    __GE?: {
      et: () => ValleyConstructor;
      Y: () => AudioStoreHook;
    };
  }
}

export const VALLEY_CHUNKS = [
  "/engine/chunks/webpack-a76c04a7ba9aa4ef.js",
  "/engine/chunks/fd9d1056-76aadce26f555392.js",
  "/engine/chunks/123-3b7f3df3cc5866d7.js",
  "/engine/chunks/450-96e2a31dde902aa5.js",
  "/engine/chunks/567-6466d5cc81546a43.js",
  "/engine/chunks/340-4c85e05b44fc7370.js",
  "/engine/chunks/15-91b52fecfdd8e21a.js",
  "/engine/chunks/780-35f43a00462f78e8.js",
  "/engine/chunks/419-c9aec889e32d9e7b.js",
  "/engine/chunks/131-8efcfd03f067c029.js",
  "/engine/chunks/app/layout-681f1a9fe4dd4628.js",
  "/engine/chunks/4b5b508e-6dceef0b9f02cb18.js",
  "/engine/chunks/8-5234b317a5794281.js",
  "/engine/chunks/785-3ec288b614fa287f.js",
  "/engine/chunks/b536a0f1-51636bd4ac051d8f.js",
  "/engine/chunks/596-40a806be0d0d2bb3.js",
  "/engine/chunks/app/page-4c279de0997d388f.js",
] as const;

function loadScriptSequential(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load chunk: ${src}`));
    document.body.appendChild(script);
  });
}

export interface BootedValley {
  valley: ValleyInstance;
  audioStore: AudioStoreHook;
  dispose: () => void;
}

/**
 * Boots the original compiled valley engine if chunks exist in `public/engine/chunks/`,
 * otherwise boots the built-in Three.js WebGL Night Flower Valley scene and Web Audio soundscape.
 */
export async function bootValleyEngine(
  container: HTMLElement,
  onLoaded: () => void,
  onIntroDone: () => void
): Promise<BootedValley> {
  try {
    const probe = await fetch(VALLEY_CHUNKS[0], { method: "HEAD" });
    if (probe.ok) {
      for (const src of VALLEY_CHUNKS) {
        await loadScriptSequential(src);
      }

      if (window.webpackChunk_N_E && window.__GE) {
        window.webpackChunk_N_E.push([
          [90001],
          {},
          (requireFn: (moduleId: number) => unknown) => {
            window.__req = requireFn;
          },
        ]);

        window.__req?.(889);

        const Valley = window.__GE.et();
        const audioStore = window.__GE.Y();

        const valley = new Valley(container, onLoaded, onIntroDone);
        audioStore().initAudio();

        return {
          valley,
          audioStore,
          dispose: () => valley.destroy?.(),
        };
      }
    }
  } catch {
    // Fall back to the Three.js WebGL ValleyScene below
  }

  const builtInAudio = new ValleyAudioStore();
  builtInAudio.initAudio();
  const valleyScene = new ValleyScene(
    container,
    onLoaded,
    onIntroDone,
    builtInAudio
  );

  return {
    valley: valleyScene,
    audioStore: () => builtInAudio,
    dispose: () => {
      valleyScene.destroy();
      builtInAudio.dispose();
    },
  };
}
