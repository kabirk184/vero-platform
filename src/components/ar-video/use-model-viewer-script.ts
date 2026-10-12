"use client";

import { useEffect, useState } from "react";

const MODEL_VIEWER_SRC = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.3.1/model-viewer.min.js";

export function useModelViewerScript() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if custom element is already defined
    if (customElements.get("model-viewer")) {
      setIsLoaded(true);
      return;
    }

    // Check if script tag already exists
    const existingScript = document.querySelector(`script[src="${MODEL_VIEWER_SRC}"]`);
    if (existingScript) {
      existingScript.addEventListener("load", () => setIsLoaded(true));
      existingScript.addEventListener("error", () => setLoadError("Failed to load Google model-viewer 4.3.1"));
      if (customElements.get("model-viewer")) {
        setIsLoaded(true);
      }
      return;
    }

    // Inject model-viewer module script cleanly once
    const script = document.createElement("script");
    script.type = "module";
    script.src = MODEL_VIEWER_SRC;
    script.async = true;

    script.onload = () => {
      customElements.whenDefined("model-viewer").then(() => {
        setIsLoaded(true);
      });
    };

    script.onerror = () => {
      setLoadError("Unable to load Google model-viewer 4.3.1 script. Check network connection.");
    };

    document.head.appendChild(script);

    return () => {
      // Keep script tag in head to avoid redundant re-downloads across navigations
    };
  }, []);

  return { isLoaded, loadError };
}
