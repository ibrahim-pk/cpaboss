import { useEffect, useRef, useState } from "react";

// Tracks whether an <img> failed to load, so a component can show a fallback instead.
// Usage: const { failed, imgRef, onError } = useImageFallback();
//        <img ref={imgRef} onError={onError} ... />
export default function useImageFallback() {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  // The image can fail before React hydrates (so onError never fires), so check it once on mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return { failed, imgRef, onError: () => setFailed(true) };
}
