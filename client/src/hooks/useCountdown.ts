"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const useCountdown = (initialSeconds: number) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  // Set when the timer starts, not during render: Date.now() is impure.
  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    endTimeRef.current ??= Date.now() + initialSeconds * 1000;
    const timer = setInterval(() => {
      const end = endTimeRef.current ?? Date.now();
      const remaining = Math.ceil((end - Date.now()) / 1000);
      setSeconds(Math.max(0, remaining));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const reset = useCallback(() => {
    endTimeRef.current = Date.now() + initialSeconds * 1000;
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  return { seconds, isFinished: seconds <= 0, reset };
};

export default useCountdown;
