"use client";

import Image from "next/image";
import { motion } from "framer-motion";

/**
 * Hero illustration: manga book with floating prediction cards,
 * an ink brush circle, and a red hanko stamp. Original artwork,
 * no copyrighted IP.
 */
export function HeroIllustration() {
  return (
    <motion.div
      className="relative mx-auto w-full max-w-[560px]"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image
          src="/hero-illustration.png"
          alt="An open manga book with floating prediction cards, an ink brush circle, and a red hanko stamp"
          width={1456}
          height={1104}
          priority
          className="h-auto w-full select-none"
        />
      </motion.div>
    </motion.div>
  );
}
