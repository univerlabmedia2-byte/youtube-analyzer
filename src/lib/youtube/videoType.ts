/**
 * 숏츠 / 롱폼 영상 구분 로직
 * - 검색 파라미터 변환
 * - 영상 길이 기반 필터링
 */

export type VideoType = "shorts" | "long";

/**
 * ISO 8601 duration을 초 단위로 변환
 * 예: "PT1M30S" -> 90, "PT5H2M" -> 18120
 */
export function parseDuration(isoDuration: string): number {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");
  const seconds = parseInt(match[3] || "0");
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * 영상 타입에 따른 검색 파라미터 반환
 * - shorts: 60초 이하 (videoDuration=short)
 * - long: 4분 이상 (videoDuration=medium 또는 long)
 */
export function getSearchParamsForType(videoType: VideoType): Record<string, string> {
  switch (videoType) {
    case "shorts":
      return { videoDuration: "short" }; // 4분 이하
    case "long":
      return { videoDuration: "medium" }; // 4분~20분 (medium) + 20분 이상(long)은 별도 처리
    default:
      return {};
  }
}

/**
 * 영상 길이 기반으로 숏츠/롱폼 필터링
 * - shorts: 60초 이하 & 세로형(#Shorts 태그 포함 가능)
 * - long: 60초 초과
 */
export function filterByVideoType(
  videos: Array<{ duration: string; title?: string; tags?: string[] }>,
  videoType: VideoType
): typeof videos {
  return videos.filter((video) => {
    const seconds = parseDuration(video.duration);

    if (videoType === "shorts") {
      // 60초 이하이거나 제목/태그에 #Shorts 포함
      const hasShortTag = video.tags?.some(
        (tag) => tag.toLowerCase() === "shorts"
      );
      const titleHasShorts = video.title?.toLowerCase().includes("#shorts");
      return seconds <= 60 || hasShortTag || titleHasShorts;
    }

    // 롱폼: 60초 초과
    return seconds > 60;
  });
}

/**
 * duration을 사람이 읽을 수 있는 형식으로 변환
 */
export function formatDuration(isoDuration: string): string {
  const totalSeconds = parseDuration(isoDuration);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
