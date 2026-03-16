"use client";

import { motion } from "framer-motion";

export type ViewMode = "card" | "table";

interface ViewToggleProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  resultCount: number;
}

export default function ViewToggle({
  viewMode,
  onViewModeChange,
  resultCount,
}: ViewToggleProps) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-[var(--text-secondary)]">
        총 <span className="font-bold text-[var(--accent-green)]">{resultCount}</span>개 영상
      </p>
      <div className="flex overflow-hidden rounded-lg border border-[var(--border-color)]">
        <button
          onClick={() => onViewModeChange("card")}
          className={`relative px-4 py-2 text-sm font-medium transition-colors ${
            viewMode === "card"
              ? "text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {viewMode === "card" && (
            <motion.div
              layoutId="viewToggle"
              className="absolute inset-0 rounded-lg bg-[var(--accent-blue)]"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="9" height="8" rx="1" />
              <rect x="14" y="3" width="9" height="8" rx="1" />
              <rect x="1" y="13" width="9" height="8" rx="1" />
              <rect x="14" y="13" width="9" height="8" rx="1" />
            </svg>
            카드
          </span>
        </button>
        <button
          onClick={() => onViewModeChange("table")}
          className={`relative px-4 py-2 text-sm font-medium transition-colors ${
            viewMode === "table"
              ? "text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {viewMode === "table" && (
            <motion.div
              layoutId="viewToggle"
              className="absolute inset-0 rounded-lg bg-[var(--accent-blue)]"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            테이블
          </span>
        </button>
      </div>
    </div>
  );
}
