import { NextRequest, NextResponse } from "next/server";
import {
  searchVideos,
  getVideoDetails,
  getChannelDetails,
  getChannelRecentVideos,
  YouTubeApiError,
} from "@/lib/youtube/client";
import { getSearchParamsForType, filterByVideoType, parseDuration } from "@/lib/youtube/videoType";
import {
  mapToAnalyzedVideo,
  filterByViewToSubRatio,
  sortByViewToSubRatio,
  calculateContribution,
  type AnalyzedVideo,
} from "@/lib/youtube/analysis";

/**
 * POST /api/youtube/search
 *
 * Request Body:
 * {
 *   apiKey: string;
 *   keyword: string;
 *   videoType: "shorts" | "long";
 *   uploadDate?: "" | "1m" | "3m" | "6m" | "1y";
 *   minViews?: number;
 *   maxSubscribers?: number; // 만 단위 (10 = 10만)
 * }
 *
 * Response:
 * {
 *   results: AnalyzedVideo[];
 *   totalFound: number;
 *   filteredCount: number;
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, keyword, videoType, uploadDate, minViews, maxSubscribers } = body;

    // 입력 검증
    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "API Key를 입력해주세요." },
        { status: 400 }
      );
    }
    if (!keyword || typeof keyword !== "string") {
      return NextResponse.json(
        { error: "검색 키워드를 입력해주세요." },
        { status: 400 }
      );
    }
    if (!videoType || !["shorts", "long"].includes(videoType)) {
      return NextResponse.json(
        { error: "영상 유형을 선택해주세요. (shorts 또는 long)" },
        { status: 400 }
      );
    }

    // 1. 검색 파라미터 구성 (숏츠/롱폼 + 업로드일자)
    const typeParams = getSearchParamsForType(videoType);

    // 업로드 일자 필터 → publishedAfter 파라미터
    if (uploadDate) {
      const now = new Date();
      switch (uploadDate) {
        case "1m": now.setMonth(now.getMonth() - 1); break;
        case "3m": now.setMonth(now.getMonth() - 3); break;
        case "6m": now.setMonth(now.getMonth() - 6); break;
        case "1y": now.setFullYear(now.getFullYear() - 1); break;
      }
      typeParams.publishedAfter = now.toISOString();
    }

    // 최대 구독자 수 (만 단위) → 서버에서 필터링 시 사용
    const maxSubCount = maxSubscribers ? maxSubscribers * 10000 : 0;
    // 최소 조회수
    const minViewCount = minViews || 0;

    // 2. 키워드로 영상 검색 (최대 50개)
    const searchResults = await searchVideos(apiKey, keyword, typeParams);

    if (searchResults.length === 0) {
      return NextResponse.json({
        results: [],
        totalFound: 0,
        filteredCount: 0,
      });
    }

    // 3. 검색된 영상의 상세 정보 조회
    const videoIds = searchResults.map((item: any) => item.id.videoId).filter(Boolean);
    const videoDetails = await getVideoDetails(apiKey, videoIds);

    // 4. 영상 타입 필터링 (정확한 숏츠/롱폼 구분)
    const filteredByType = filterByVideoType(
      videoDetails.map((v: any) => ({
        ...v,
        duration: v.contentDetails?.duration || "",
        title: v.snippet?.title || "",
        tags: v.snippet?.tags || [],
      })),
      videoType
    );

    // 5. 채널 정보 조회 (구독자 수)
    const channelIds = filteredByType.map((v: any) => v.snippet?.channelId).filter(Boolean);
    const channelDetails = await getChannelDetails(apiKey, channelIds);

    // 채널 데이터 맵 구성
    const channelMap = new Map<string, { subscriberCount: number; videoCount: number }>();
    for (const ch of channelDetails) {
      channelMap.set(ch.id, {
        subscriberCount: parseInt(ch.statistics?.subscriberCount || "0"),
        videoCount: parseInt(ch.statistics?.videoCount || "0"),
      });
    }

    // 6. 분석 데이터 생성
    const analyzedVideos: AnalyzedVideo[] = filteredByType.map((video: any) => {
      const channelData = channelMap.get(video.snippet?.channelId) || {
        subscriberCount: 0,
        videoCount: 0,
      };
      return mapToAnalyzedVideo(video, channelData);
    });

    // 7. 필터 적용: 최소 조회수, 최대 구독자 수, 구독자 대비 조회수 100% 이상
    let filtered = filterByViewToSubRatio(analyzedVideos, 100);

    if (minViewCount > 0) {
      filtered = filtered.filter((v) => v.viewCount >= minViewCount);
    }
    if (maxSubCount > 0) {
      filtered = filtered.filter((v) => v.subscriberCount <= maxSubCount);
    }

    // 8. 기여도 산정 - 각 채널의 최근 영상 평균 조회수 기반
    const uniqueChannelIds = [...new Set(filtered.map((v) => v.channelId))];
    const channelAvgViewsMap = new Map<string, number>();

    // 채널별 최근 영상을 병렬로 조회
    const channelVideoPromises = uniqueChannelIds.map(async (chId) => {
      try {
        const recentVideos = await getChannelRecentVideos(apiKey, chId, 30);

        // 숏츠/롱폼에 맞는 영상만 필터링하여 평균 조회수 계산
        const filteredVideos = recentVideos.filter((v: { duration: string }) => {
          const seconds = parseDuration(v.duration);
          return videoType === "shorts" ? seconds <= 60 : seconds > 60;
        });

        if (filteredVideos.length > 0) {
          const totalViews = filteredVideos.reduce(
            (sum: number, v: { viewCount: number }) => sum + v.viewCount, 0
          );
          channelAvgViewsMap.set(chId, totalViews / filteredVideos.length);
        } else {
          // 해당 타입 영상이 없으면 전체 평균 사용
          const totalViews = recentVideos.reduce(
            (sum: number, v: { viewCount: number }) => sum + v.viewCount, 0
          );
          channelAvgViewsMap.set(chId, recentVideos.length > 0 ? totalViews / recentVideos.length : 0);
        }
      } catch {
        channelAvgViewsMap.set(chId, 0);
      }
    });

    await Promise.all(channelVideoPromises);

    // 기여도 점수 반영
    const withContribution = filtered.map((video) => ({
      ...video,
      contribution: calculateContribution(
        video.viewCount,
        channelAvgViewsMap.get(video.channelId) || 0
      ),
    }));

    // 9. 비율 기준 정렬 후 최대 30개 반환
    const sorted = sortByViewToSubRatio(withContribution).slice(0, 30);

    return NextResponse.json({
      results: sorted,
      totalFound: searchResults.length,
      filteredCount: sorted.length,
    });
  } catch (error) {
    if (error instanceof YouTubeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { error: "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요." },
      { status: 500 }
    );
  }
}
