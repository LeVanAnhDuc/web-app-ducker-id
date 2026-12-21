"use client";

// libs
import { useEffect, useRef } from "react";
// types
import type { DependencyList, EffectCallback } from "react";

const useUpdateEffect = (callback: EffectCallback, deps?: DependencyList) => {
  // Read and written only inside effects: a ref touched during render is
  // what react-hooks/refs forbids.
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    return callback();
  }, deps);

  // StrictMode unmounts and remounts once in development; re-arm so the
  // remount counts as a mount again instead of an update.
  useEffect(
    () => () => {
      isFirstRun.current = true;
    },
    []
  );
};

export default useUpdateEffect;
