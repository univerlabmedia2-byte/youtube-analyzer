"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { VideoType } from "@/lib/youtube/videoType";

export interface SearchFilters {
  videoType: VideoType;
  uploadDate: string;    // "" | "1m" | "3m" | "6m" | "1y"
  minViews: number;      // 0 = 기본설정(필터 없음)
  maxSubscribers: number; // 0 = 전체
}

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onSearch: () => void;
  isLoading: boolean;
}

const UPLOAD_DATE_OPTIONS = [
  { value: "", label: "전체" },
  { value: "1m", label: "1달 전" },
  { value: "3m", label: "3달 전" },
  { value: "6m", label: "6개월 전" },
  { value: "1y", label: "1년 전" },
];

const MAX_SUB_OPTIONS = [
  { value: 0, label: "전체" },
  { value: 10, label: "10만 이하" },
  { value: 20, label: "20만 이하" },
  { value: 30, label: "30만 이하" },
  { value: 40, label: "40만 이하" },
  { value: 50, label: "50만 이하" },
  { value: 100, label: "100만 이하" },
];

export default function FilterPanel({
  filters,
  onFiltersChange,
  onSearch,
  isLoading,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 닫기
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const activeFilterCount = [
    filters.uploadDate !== "",
    filters.minViews > 0,
    filters.maxSubscribers > 0,
  ].filter(Boolean).length;

  return (
    <div className="relative" ref={panelRef}>
      {/* 톱니 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative rounded-lg border px-3 py-2.5 transition-all active:scale-95 ${
          isOpen
            ? "border-[var(--accent-purple)] bg-[var(--accent-purple)]/10 text-[var(--accent-purple)]"
            : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-purple)] hover:text-[var(--text-primary)]"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        {activeFilterCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-purple)] text-[10px] font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* 필터 패널 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/80 backdrop-blur-xl p-5 shadow-2xl shadow-black/40"
          >
            <h3 className="mb-4 text-sm font-bold text-[var(--text-primary)]">검색 필터</h3>

            {/* 1. 롱폼/숏폼 */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                영상 유형
              </label>
              <div className="flex gap-2">
                {(["shorts", "long"] as VideoType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => onFiltersChange({ ...filters, videoType: type })}
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                      filters.videoType === type
                        ? type === "shorts"
                          ? "border-[var(--accent-pink)] bg-[var(--accent-pink)]/10 text-[var(--accent-pink)]"
                          : "border-[var(--accent-blue)] bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]"
                        : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {type === "shorts" ? "Shorts" : "Long-form"}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. 업로드 일자 */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                업로드 일자
              </label>
              <div className="flex flex-wrap gap-1.5">
                {UPLOAD_DATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onFiltersChange({ ...filters, uploadDate: opt.value })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                      filters.uploadDate === opt.value
                        ? "border-[var(--accent-purple)] bg-[var(--accent-purple)]/10 text-[var(--accent-purple)]"
                        : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. 최소 조회수 */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                최소 조회수
              </label>
              <input
                type="number"
                value={filters.minViews || ""}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    minViews: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="기본설정 (필터 없음)"
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-all focus:border-[var(--accent-purple)] focus:ring-1 focus:ring-[var(--accent-purple)]"
              />
            </div>

            {/* 4. 최대 구독자 수 */}
            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                채널 구독자 수
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MAX_SUB_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onFiltersChange({ ...filters, maxSubscribers: opt.value })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                      filters.maxSubscribers === opt.value
                        ? "border-[var(--accent-purple)] bg-[var(--accent-purple)]/10 text-[var(--accent-purple)]"
                        : "border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 검색하기 버튼 */}
            <button
              onClick={() => {
                setIsOpen(false);
                onSearch();
              }}
              disabled={isLoading}
              className="w-full rounded-lg bg-[var(--accent-purple)] py-2.5 text-sm font-medium text-white transition-all hover:bg-purple-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "분석 중..." : "검색하기"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
