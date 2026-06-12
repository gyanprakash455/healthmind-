"use client";

import { useEffect, useState } from "react";

export function EasterEgg() {
  const [sequence, setSequence] = useState<string[]>([]);

  useEffect(() => {
    const konamiCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    
    const handleKeyDown = (e: KeyboardEvent) => {
      setSequence(prev => {
        const newSequence = [...prev, e.key];
        if (newSequence.length > konamiCode.length) {
          newSequence.shift();
        }
        
        if (newSequence.join(",") === konamiCode.join(",")) {
          alert("🧠 MindCampus Developer Mode Unlocked! Just kidding, but take a deep breath. You're doing great.");
          document.body.style.filter = "invert(1) hue-rotate(180deg)";
          setTimeout(() => {
            document.body.style.filter = "none";
          }, 5000);
        }
        return newSequence;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
