"use client";

// libs
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// `false` on the server and during hydration, `true` on every client render
// after it — without a setState inside an effect.
const useHasMounted = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

export default useHasMounted;
