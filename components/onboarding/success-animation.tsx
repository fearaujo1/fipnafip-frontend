"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import type { AnimationItem } from "lottie-web";

// Quadro com o check completo, antes dos confetes.
const FINISHED_CHECK_FRAME = 59;

export function SuccessAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let animation: AnimationItem | undefined;

    async function load() {
      try {
        // A versão "light" não executa código contido no arquivo da animação.
        const [{ default: lottie }, { default: animationData }] =
          await Promise.all([
            import("lottie-web/build/player/lottie_light"),
            import("./success-check-fipnafip.json"),
          ]);

        if (cancelled || !containerRef.current) return;

        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        animation = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop: false,
          autoplay: !reduceMotion,
          // O player altera o objeto recebido.
          animationData: structuredClone(animationData),
        });

        if (reduceMotion) {
          animation.goToAndStop(FINISHED_CHECK_FRAME, true);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    load();

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, []);

  if (failed) {
    return <CircleCheck aria-hidden className="mx-auto size-24 text-primary" />;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden
      data-testid="success-animation"
      className="mx-auto size-52"
    />
  );
}
