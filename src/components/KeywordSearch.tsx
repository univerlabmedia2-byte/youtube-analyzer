"use client";

import { motion } from "framer-motion";

interface KeywordSearchProps {
  keyword: string;
  onKeywordChange: (keyword: string) => void;
  onSearch: () => void;
  isLoading: boolean;
}

export default function KeywordSearch({
  keyword,
  onKeywordChange,
  onSearch,
  isLoading,
}: KeywordSearchProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) {
      onSearch();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="flex flex-col gap-2"
    >
      <label className="text-sm font-medium text-[var(--text-secondary)]">
        검색 키워드
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="분석할 키워드를 입력하세요"
          className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-all focus:border-[var(--accent-purple)] focus:ring-1 focus:ring-[var(--accent-purple)]"
        />
        <button
          onClick={onSearch}
          disabled={isLoading}
          className="shrink-0 rounded-lg bg-[var(--accent-purple)] px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-purple-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              분석 중...
            </span>
          ) : (
            "검색"
          )}
        </button>
      </div>
    </motion.div>
  );
}
