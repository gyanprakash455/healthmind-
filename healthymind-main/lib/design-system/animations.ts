/**
 * MindCampus Enterprise Design System - Animations & Motion
 * Provides calm, predictable motion for realtime state changes.
 */

export const transitions = {
  calm: {
    type: "spring",
    stiffness: 100,
    damping: 20,
    mass: 1,
  },
  snappy: {
    type: "spring",
    stiffness: 300,
    damping: 25,
    mass: 0.5,
  },
  fade: {
    type: "tween",
    ease: "easeInOut",
    duration: 0.2,
  },
} as const;

export const variants = {
  fadeIn: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  },
  pulse: {
    initial: { scale: 1, opacity: 1 },
    animate: {
      scale: [1, 1.05, 1],
      opacity: [1, 0.8, 1],
      transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
    }
  }
};
