// libs
import { useEffect, useState } from "react";

// `true` as soon as `flag` is, and for `delayMs` after it turns back off.
const useDelayedFlag = (flag: boolean, delayMs = 300) => {
  const [lingering, setLingering] = useState(flag);
  const [prevFlag, setPrevFlag] = useState(flag);

  // Adjusting state while rendering, not in an effect: React re-renders
  // straight away instead of painting a frame with the stale value.
  if (flag !== prevFlag) {
    setPrevFlag(flag);
    if (flag) setLingering(true);
  }

  useEffect(() => {
    if (flag) return;
    const timer = setTimeout(() => setLingering(false), delayMs);
    return () => clearTimeout(timer);
  }, [flag, delayMs]);

  return flag || lingering;
};

export default useDelayedFlag;
