import { useEffect, useRef } from "react";
import { Art } from "./ui/controls";
import type { Copy } from "../lib/copy";

export function WindowsInstallGuide({ copy }: { copy: Copy }) {
  const gridRef = useRef<HTMLOListElement>(null);
  const steps = [
    { image: "open.png", caption: copy.installStepOpen, variant: "open", node: "1406:792" },
    { image: "allow.png", caption: copy.installStepAllow, variant: "allow", node: "1406:795" },
    { image: "install.png", caption: copy.installStepFinish, variant: "install", node: "1406:798" },
  ];

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const media = window.matchMedia("(max-width: 900px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let resumeTimer = 0;

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };
    const start = () => {
      stop();
      if (!media.matches || reducedMotion.matches) return;
      timer = window.setInterval(() => {
        if (document.hidden || grid.contains(document.activeElement)) return;
        const pageWidth = grid.clientWidth;
        if (!pageWidth) return;
        const page = Math.round(grid.scrollLeft / pageWidth);
        grid.scrollTo({
          left: ((page + 1) % steps.length) * pageWidth,
          behavior: "smooth",
        });
      }, 4500);
    };
    const pauseForInteraction = () => {
      stop();
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(start, 8000);
    };

    grid.addEventListener("pointerdown", pauseForInteraction);
    grid.addEventListener("keydown", pauseForInteraction);
    media.addEventListener("change", start);
    reducedMotion.addEventListener("change", start);
    start();

    return () => {
      stop();
      window.clearTimeout(resumeTimer);
      grid.removeEventListener("pointerdown", pauseForInteraction);
      grid.removeEventListener("keydown", pauseForInteraction);
      media.removeEventListener("change", start);
      reducedMotion.removeEventListener("change", start);
    };
  }, [steps.length]);

  return (
    <section
      className="windows-install-guide"
      aria-label={copy.windowsInstallerGuide}
      data-node-id="1418:3274"
    >
      <ol ref={gridRef} className="install-guide-grid">
        {steps.map((step) => (
          <li
            key={step.variant}
            className={`install-guide-card install-guide-card--${step.variant}`}
            data-node-id={step.node}
          >
            <Art name={`install-guide/${step.image}`} width={392} height={300} />
            <p className="install-guide-caption">{step.caption}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
