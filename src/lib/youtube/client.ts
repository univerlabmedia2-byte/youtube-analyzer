/**
 * YouTube Data API v3 공통 클라이언트
 * - 모든 YouTube API 호출은 이 모듈을 통해 서버에서만 실행
 * - API Key는 요청 시에만 사용, 서버에 영구 저장하지 않음
 */

const BASE_URL = "https://www.googleapis.com/youtube/v3";

export class YouTubeApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "YouTubeApiError";
  }
}

export async function fetchYouTube(
  apiKey: string,
  endpoint: string,
  params: Record<string, string>
) {
  const searchParams = new URLSearchParams({ ...params, key: apiKey });
  const url = `${BASE_URL}/${endpoint}?${searchParams}`;

  const res = await fetch(url);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = body?.error;

    if (res.status === 403 && error?.errors?.[0]?.reason === "quotaExceeded") {
      throw new YouTubeApiError(403, "QUOTA_EXCEEDED", "YouTube API 일일 할당량이 초과되었습니다.");
    }
    if (res.status === 400 && error?.errors?.[0]?.reason === "keyInvalid") {
      throw new YouTubeApiError(400, "INVALID_KEY", "유효하지 않은 API Key입니다. 키를 확인해주세요.");
    }
    if (res.status === 403) {
      throw new YouTubeApiError(403, "FORBIDDEN", "API Key에 YouTube Data API v3 권한이 없습니다.");
    }

    throw new YouTubeApiError(
      res.status,
      "API_ERROR",
      error?.message || `YouTube API 오류 (${res.status})`
    );
  }

  return res.json();
}

/**
 * 비디오 상세 정보 조회 (statistics, contentDetails 포함)
 */
export async function getVideoDetails(apiKey: string, videoIds: string[]) {
  if (videoIds.length === 0) return [];

  const data = await fetchYouTube(apiKey, "videos", {
    part: "snippet,statistics,contentDetails",
    id: videoIds.join(","),
  });

  return data.items || [];
}

/**
 * 채널 정보 조회 (구독자 수, 영상 수 등)
 */
export async function getChannelDetails(apiKey: string, channelIds: string[]) {
  if (channelIds.length === 0) return [];

  // 중복 제거
  const uniqueIds = [...new Set(channelIds)];

  // YouTube API는 한 번에 최대 50개 채널 조회 가능
  const chunks: string[][] = [];
  for (let i = 0; i < uniqueIds.length; i += 50) {
    chunks.push(uniqueIds.slice(i, i + 50));
  }

  const results: any[] = [];
  for (const chunk of chunks) {
    const data = await fetchYouTube(apiKey, "channels", {
      part: "snippet,statistics",
      id: chunk.join(","),
    });
    results.push(...(data.items || []));
  }

  return results;
}

/**
 * 채널의 최근 영상 목록 조회 (기여도 산정용)
 * 채널별 최근 영상 ID를 가져온 후, 상세 정보(duration, viewCount)를 조회
 */
export async function getChannelRecentVideos(
  apiKey: string,
  channelId: string,
  maxResults: number = 30
) {
  // 1. 채널의 최근 영상 검색
  const searchData = await fetchYouTube(apiKey, "search", {
    part: "id",
    channelId,
    type: "video",
    maxResults: String(maxResults),
    order: "date",
  });

  const videoIds = (searchData.items || [])
    .map((item: any) => item.id?.videoId)
    .filter(Boolean);

  if (videoIds.length === 0) return [];

  // 2. 영상 상세 정보 조회 (duration, viewCount 필요)
  const detailData = await fetchYouTube(apiKey, "videos", {
    part: "contentDetails,statistics",
    id: videoIds.join(","),
  });

  return (detailData.items || []).map((item: any) => ({
    videoId: item.id,
    duration: item.contentDetails?.duration || "",
    viewCount: parseInt(item.statistics?.viewCount || "0"),
  }));
}

/**
 * 키워드 검색 (한국 영상 기준)
 */
export async function searchVideos(
  apiKey: string,
  query: string,
  params: Record<string, string> = {}
) {
  const data = await fetchYouTube(apiKey, "search", {
    part: "snippet",
    q: query,
    type: "video",
    regionCode: "KR",
    relevanceLanguage: "ko",
    maxResults: "50",
    order: "relevance",
    ...params,
  });

  return data.items || [];
}
