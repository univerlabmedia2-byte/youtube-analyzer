"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { AnalyzedVideo, ScoreResult } from "@/lib/youtube/analysis";
import { formatNumber, formatDate } from "@/lib/youtube/analysis";

function ScoreBadge({ score }: { score: ScoreResult | null }) {
  if (!score) return <span className="text-[var(--text-secondary)]">—</span>;

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
      style={{
        color: score.color,
        backgroundColor: `${score.color}15`,
        border: `1px solid ${score.color}30`,
      }}
    >
      {score.label}
    </span>
  );
}

interface VideoTableProps {
  videos: AnalyzedVideo[];
}

export default function VideoTable({ videos }: VideoTableProps) {
  if (videos.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="overflow-x-auto rounded-xl border border-[var(--border-color)]"
    >
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border-color)] bg-[var(--bg-card)]">
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              썸네일
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              제목
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              조회수
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              구독자 수
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              총 영상 수
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              기여도
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              성과도
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
              게시일
            </th>
          </tr>
        </thead>
        <tbody>
          {videos.map((video, index) => (
            <motion.tr
              key={video.videoId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] transition-colors hover:bg-[var(--bg-card)]"
            >
              {/* 썸네일 */}
              <td className="px-4 py-3">
                <a
                  href={`https://www.youtube.com/watch?v=${video.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <div className="relative h-14 w-24 overflow-hidden rounded-md">
                    <Image
                      src={video.thumbnail}
                      alt={video.title}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>
                </a>
              </td>

              {/* 제목 */}
              <td className="max-w-[200px] px-4 py-3">
                <a
                  href={`https://www.youtube.com/watch?v=${video.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="line-clamp-2 text-sm text-[var(--text-primary)] hover:text-[var(--accent-blue)] transition-colors"
                >
                  {video.title}
                </a>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {video.channelTitle}
                </p>
              </td>

              {/* 조회수 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--text-primary)]">
                {formatNumber(video.viewCount)}
                <span className="ml-1 text-xs text-[var(--accent-green)]">
                  ({video.viewToSubRatio.toFixed(0)}%)
                </span>
              </td>

              {/* 구독자 수 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--text-primary)]">
                {formatNumber(video.subscriberCount)}
              </td>

              {/* 총 영상 수 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--text-primary)]">
                {formatNumber(video.totalVideos)}
              </td>

              {/* 기여도 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                <ScoreBadge score={video.contribution} />
              </td>

              {/* 성과도 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                <ScoreBadge score={video.performance} />
              </td>

              {/* 게시일 */}
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--text-secondary)]">
                {formatDate(video.publishedAt)}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}
