/**
 * 영상 분석 로직
 * - 구독자 대비 조회수 필터링 (100% 이상)
 * - 비율 계산
 * - 성과도 / 기여도 산정
 * - 결과 데이터 포맷 통일
 */

export interface ScoreResult {
  score: 1 | 2 | 3 | 4 | 5;
  label: "Excellent" | "Great" | "Good" | "Normal" | "Bad";
  color: string; // tailwind-safe color value
}

export interface AnalyzedVideo {
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  subscriberCount: number;
  totalVideos: number;
  duration: string;
  // 분석 지표
  viewToSubRatio: number;   // 구독자 대비 조회수 비율 (%)
  likeToSubRatio: number;   // 구독자 대비 좋아요 비율 (%)
  contribution: ScoreResult | null;  // 기여도
  performance: ScoreResult | null;   // 성과도
}

/**
 * 원본 API 데이터를 AnalyzedVideo 형식으로 변환
 */
export function mapToAnalyzedVideo(
  videoItem: any,
  channelData: { subscriberCount: number; videoCount: number }
): AnalyzedVideo {
  const viewCount = parseInt(videoItem.statistics?.viewCount || "0");
  const likeCount = parseInt(videoItem.statistics?.likeCount || "0");
  const commentCount = parseInt(videoItem.statistics?.commentCount || "0");
  const subscriberCount = channelData.subscriberCount;

  return {
    videoId: videoItem.id,
    title: videoItem.snippet?.title || "",
    channelTitle: videoItem.snippet?.channelTitle || "",
    channelId: videoItem.snippet?.channelId || "",
    thumbnail:
      videoItem.snippet?.thumbnails?.high?.url ||
      videoItem.snippet?.thumbnails?.medium?.url ||
      videoItem.snippet?.thumbnails?.default?.url ||
      "",
    publishedAt: videoItem.snippet?.publishedAt || "",
    viewCount,
    likeCount,
    commentCount,
    subscriberCount,
    totalVideos: channelData.videoCount,
    duration: videoItem.contentDetails?.duration || "",
    viewToSubRatio: calculateRatio(viewCount, subscriberCount),
    likeToSubRatio: calculateRatio(likeCount, subscriberCount),
    contribution: null, // route.ts에서 채널 평균 조회수 기반으로 별도 산정
    performance: calculatePerformance(viewCount, subscriberCount),
  };
}

/**
 * 구독자 대비 비율 계산 (%)
 * 구독자가 0이면 Infinity 방지를 위해 0 반환
 */
function calculateRatio(value: number, subscribers: number): number {
  if (subscribers <= 0) return 0;
  return Math.round((value / subscribers) * 100 * 10) / 10;
}

/**
 * 구독자 대비 조회수 100% 이상인 영상만 필터링
 */
export function filterByViewToSubRatio(
  videos: AnalyzedVideo[],
  minRatio: number = 100
): AnalyzedVideo[] {
  return videos.filter((v) => v.viewToSubRatio >= minRatio);
}

/**
 * 조회수 대비 구독자 비율 기준으로 내림차순 정렬
 */
export function sortByViewToSubRatio(videos: AnalyzedVideo[]): AnalyzedVideo[] {
  return [...videos].sort((a, b) => b.viewToSubRatio - a.viewToSubRatio);
}

/**
 * 숫자 포맷팅 (한국어)
 */
export function formatNumber(num: number): string {
  if (num >= 100_000_000) return `${(num / 100_000_000).toFixed(1)}억`;
  if (num >= 10_000) return `${(num / 10_000).toFixed(1)}만`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}천`;
  return num.toLocaleString();
}

/**
 * 날짜 포맷팅
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

/**
 * 성과도 계산 - 구독자 수 대비 조회수 기준
 * 5점: 500% 이상 - Excellent (빨간색)
 * 4점: 300% 이상 - Great (초록색)
 * 3점: 100% 이상 - Good (파랑색)
 * 2점: 50% 이상 - Normal (검정색)
 * 1점: 50% 미만 - Bad (회색)
 */
export function calculatePerformance(viewCount: number, subscriberCount: number): ScoreResult {
  if (subscriberCount <= 0) return { score: 1, label: "Bad", color: "#6b7280" };

  const ratio = (viewCount / subscriberCount) * 100;

  if (ratio >= 500) return { score: 5, label: "Excellent", color: "#ef4444" };
  if (ratio >= 300) return { score: 4, label: "Great", color: "#10b981" };
  if (ratio >= 100) return { score: 3, label: "Good", color: "#3b82f6" };
  if (ratio >= 50)  return { score: 2, label: "Normal", color: "#1e293b" };
  return { score: 1, label: "Bad", color: "#6b7280" };
}

/**
 * 기여도 계산 - 채널 평균 조회수 대비 해당 영상 조회수
 * (채널 평균은 숏츠/롱폼에 따라 다르게 산정)
 *
 * 5점: 1000% 이상 - Excellent (빨간색)
 * 4점: 500% 이상 - Great (초록색)
 * 3점: 100% 이상 - Good (파랑색)
 * 2점: 100% 미만 - Normal (검정색)
 * 1점: 50% 미만 - Bad (회색)
 */
export function calculateContribution(videoViewCount: number, channelAvgViews: number): ScoreResult {
  if (channelAvgViews <= 0) return { score: 1, label: "Bad", color: "#6b7280" };

  const ratio = (videoViewCount / channelAvgViews) * 100;

  if (ratio >= 1000) return { score: 5, label: "Excellent", color: "#ef4444" };
  if (ratio >= 500)  return { score: 4, label: "Great", color: "#10b981" };
  if (ratio >= 100)  return { score: 3, label: "Good", color: "#3b82f6" };
  if (ratio >= 50)   return { score: 2, label: "Normal", color: "#1e293b" };
  return { score: 1, label: "Bad", color: "#6b7280" };
}
