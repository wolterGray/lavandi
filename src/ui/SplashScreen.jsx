import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import LogoNuar from "./LogoNuar";

const MIN_MS = 1100;

export default function SplashScreen({ onDone }) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      onDone?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, MIN_MS);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, onDone]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-void"
          style={{
            backgroundColor: "#0B060E",
            backgroundImage:
              "linear-gradient(rgba(11, 6, 14, 0.36), rgba(11, 6, 14, 0.62)), url('/NUARR-dark-purple-silk-poster.webp')",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 1, 0.4, 1] }}
          aria-hidden="true"
        >
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            src="/nuarr-dark-purple-silk.mp4"
            poster="/NUARR-dark-purple-silk-poster.webp"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
          <div className="absolute inset-0 bg-[#0B060E]/55" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,6,14,0.42)_72%,rgba(11,6,14,0.82)_100%)]" />
          <LogoNuar gold className="relative z-10 !mb-0 max-w-[7rem] sm:max-w-[9rem]" />
          <div
            className="relative z-10 mt-10 h-4 w-4 rounded-full border border-gold/15 border-t-gold/55 animate-spin"
            aria-hidden="true"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
