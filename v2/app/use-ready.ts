import { useEffect, useState } from "react";

// Static HTML is visible before React has attached the controls on a slow link.
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
