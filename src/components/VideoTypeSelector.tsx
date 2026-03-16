"use client";

import { motion } from "framer-motion";
import type { VideoType } from "@/lib/youtube/videoType";

interface VideoTypeSelectorProps {
  videoType: VideoType;
  onVideoTypeChange: (type: VideoType) => void;
}

export default function VideoTypeSelector({
  videoType,
  onVideoTypeChange,
}: VideoTypeSelectorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="flex flex-col gap-2"
    >
      <label className="text-sm font-medium text-[var(--text-secondary)]">
        영상 유형
      </label>
      <div className="flex gap-2">
        <button
          onClick={() => onVideoTypeChange("shorts")}
          className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all active:scale-95 ${
            videoType === "shorts"
              ? "border-[var(--accent-pink)] bg-[var(--accent-pink)]/10 text-[var(--accent-pink)]"
              : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-pink)] hover:text-[var(--accent-pink)]"
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/>
            </svg>
            Shorts
          </span>
        </button>
        <button
          onClick={() => onVideoTypeChange("long")}
          className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all active:scale-95 ${
            videoType === "long"
              ? "border-[var(--accent-blue)] bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]"
              : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Long-form
          </span>
        </button>
      </div>
    </motion.div>
  );
}
