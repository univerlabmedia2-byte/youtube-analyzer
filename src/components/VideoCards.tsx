"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { AnalyzedVideo } from "@/lib/youtube/analysis";
import { formatNumber, formatDate } from "@/lib/youtube/analysis";

interface VideoCardsProps {
  videos: AnalyzedVideo[];
}

export default function VideoCards({ videos }: VideoCardsProps) {
  if (videos.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((video, index) => (
        <motion.a
          key={video.videoId}
          href={`https://www.youtube.com/watch?v=${video.videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          whileHover={{ y: -4, scale: 1.02 }}
          className="group overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] transition-shadow hover:shadow-lg hover:shadow-blue-500/10"
        >
          {/* 썸네일 */}
          <div className="relative aspect-video w-full overflow-hidden">
            <Image
              src={video.thumbnail}
              alt={video.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs text-white">
              {video.viewToSubRatio.toFixed(0)}%
            </div>
          </div>

          {/* 정보 */}
          <div className="p-3">
            <h3 className="mb-2 line-clamp-2 text-sm font-medium text-[var(--text-primary)]">
              {video.title}
            </h3>
            <p className="mb-3 text-xs text-[var(--text-secondary)]">
              {video.channelTitle}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[var(--bg-secondary)] p-2">
                <p className="text-[10px] text-[var(--text-secondary)]">구독자 대비 조회수</p>
                <p className="text-sm font-bold text-[var(--accent-green)]">
                  {video.viewToSubRatio.toFixed(1)}%
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg-secondary)] p-2">
                <p className="text-[10px] text-[var(--text-secondary)]">구독자 대비 좋아요</p>
                <p className="text-sm font-bold text-[var(--accent-pink)]">
                  {video.likeToSubRatio.toFixed(1)}%
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg-secondary)] p-2">
                <p className="text-[10px] text-[var(--text-secondary)]">업로드 날짜</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {formatDate(video.publishedAt)}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg-secondary)] p-2">
                <p className="text-[10px] text-[var(--text-secondary)]">구독자 수</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {formatNumber(video.subscriberCount)}
                </p>
              </div>
            </div>
          </div>
        </motion.a>
      ))}
    </div>
  );
}
