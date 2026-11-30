"use client";

import { useEffect, useState } from "react";
import { subscribeDataChanges } from "./idb";

export function useDataVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    return subscribeDataChanges(() => {
      setVersion((v) => v + 1);
    });
  }, []);

  return version;
}
