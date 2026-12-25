"use client";

import { useEffect, useState } from "react";

export const useReducedMotion = (): boolean => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mql.matches);

    const listener = () => setReducedMotion(mql.matches);
    window.addEventListener("change", listener);
    return () => window.removeEventListener("change", listener);
  }, []);

  return reducedMotion;
};
