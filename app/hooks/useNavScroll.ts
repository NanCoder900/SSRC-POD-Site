import { useState, useEffect } from "react";

export function useNavScroll() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let lastY = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;

      // Hero section visible
      if (currentY < window.innerHeight) {
        setVisible(true);
        lastY = currentY;
        return;
      }

      const delta = currentY - lastY;

      if (Math.abs(delta) < 10) return;

      setVisible(delta < 0);

      lastY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  return visible;
}