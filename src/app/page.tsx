"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ApiKeyInput from "@/components/ApiKeyInput";
import KeywordSearch from "@/components/KeywordSearch";
import FilterPanel, { type SearchFilters } from "@/components/FilterPanel";
import VideoCards from "@/components/VideoCards";
import VideoTable from "@/components/VideoTable";
import ViewToggle, { type ViewMode } from "@/components/ViewToggle";
import type { AnalyzedVideo } from "@/lib/youtube/analysis";

interface SearchResponse {
  results: AnalyzedVideo[];
  totalFound: number;
  filteredCount: number;
}

interface ErrorResponse {
  error: string;
  code?: string;
}

export default function HomePage() {
  const [apiKey, setApiKey] = useState("");
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({
    videoType: "long",
    uploadDate: "",
    minViews: 0,
    maxSubscribers: 0,
  });
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [results, setResults] = useState<AnalyzedVideo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // localStorage에서 API Key 복원
  useEffect(() => {
    const savedKey = localStorage.getItem("yt-api-key");
    if (savedKey) setApiKey(savedKey);
  }, []);

  // API Key 변경 시 localStorage에 저장
  const handleApiKeyChange = useCallback((key: string) => {
    setApiKey(key);
    if (key) {
      localStorage.setItem("yt-api-key", key);
    } else {
      localStorage.removeItem("yt-api-key");
    }
  }, []);

  const handleSearch = useCallback(async () => {
    if (!apiKey.trim()) {
      setError("YouTube API Key를 입력해주세요.");
      return;
    }
    if (!keyword.trim()) {
      setError("검색 키워드를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);
    setHasSearched(true);

    try {
      const res = await fetch("/api/youtube/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          keyword,
          videoType: filters.videoType,
          uploadDate: filters.uploadDate,
          minViews: filters.minViews,
          maxSubscribers: filters.maxSubscribers,
        }),
      });

      const data: SearchResponse | ErrorResponse = await res.json();

      if (!res.ok) {
        setError((data as ErrorResponse).error || "검색 중 오류가 발생했습니다.");
        return;
      }

      const successData = data as SearchResponse;
      setResults(successData.results);

      if (successData.results.length === 0) {
        setError("조건에 맞는 영상을 찾지 못했습니다. 다른 키워드로 검색해보세요.");
      }
    } catch {
      setError("네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, keyword, filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* 헤더 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-3xl font-bold">
          <span className="bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] bg-clip-text text-transparent">
            YouTube Analyzer
          </span>
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          키워드 기반으로 구독자 대비 조회수가 높은 영상을 분석합니다
        </p>
      </motion.div>

      {/* 입력 섹션 */}
      <div className="mb-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
        <div className="space-y-4">
          <ApiKeyInput apiKey={apiKey} onApiKeyChange={handleApiKeyChange} />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <KeywordSearch
                keyword={keyword}
                onKeywordChange={setKeyword}
                onSearch={handleSearch}
                isLoading={isLoading}
              />
            </div>
            <FilterPanel
              filters={filters}
              onFiltersChange={setFilters}
              onSearch={handleSearch}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>

      {/* 에러 메시지 */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/10 p-4"
          >
            <p className="text-sm text-[var(--accent-red)]">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 로딩 */}
      {isLoading && (
        <div className="mb-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--accent-blue)] border-t-transparent" />
            <p className="text-sm text-[var(--text-secondary)]">
              영상을 분석하고 있습니다... 잠시만 기다려주세요.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
                <div className="skeleton aspect-video w-full" />
                <div className="p-3">
                  <div className="skeleton mb-2 h-4 w-3/4 rounded" />
                  <div className="skeleton mb-3 h-3 w-1/2 rounded" />
                  <div className="grid grid-cols-2 gap-2">
                    {Array.from({ length: 4 }).map((_, j) => (
                      <div key={j} className="skeleton h-12 rounded-lg" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 결과 섹션 */}
      {results.length > 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <ViewToggle
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            resultCount={results.length}
          />

          <AnimatePresence mode="wait">
            {viewMode === "card" ? (
              <motion.div
                key="card"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <VideoCards videos={results} />
              </motion.div>
            ) : (
              <motion.div
                key="table"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <VideoTable videos={results} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 초기 상태 */}
      {!isLoading && results.length === 0 && !error && !hasSearched && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-20 text-center"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--bg-card)]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <p className="text-[var(--text-secondary)]">
            키워드를 입력하고 검색해보세요
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            구독자 대비 조회수 100% 이상인 영상을 찾아드립니다
          </p>
        </motion.div>
      )}
    </div>
  );
}
