import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";

let currentLenis: Lenis | null = null;
const listeners = new Set<() => void>();

function setLenis(instance: Lenis | null) {
  currentLenis = instance;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => currentLenis;
const getServerSnapshot = () => null;

export function useLenis() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const instance = new Lenis({
      autoRaf: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    setLenis(instance);

    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return children;
}
