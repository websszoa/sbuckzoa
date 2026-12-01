import { IMAGE_BASE_URL } from "@/lib/constants";

/**
 * 직접 찍은 매장 사진 (Cloudflare R2에 올린 WebP)
 * - 파일 이름 규칙: {매장 id}-{두 자리 번호}.webp  예) 4687-01.webp
 * - 여기에 "매장 id: 사진 장수"를 적으면 그 매장은 스타벅스 공식 사진 대신 이 사진을 보여준다
 *
 * 사진을 추가하는 순서
 * 1. 960×1280 정도로 WebP 변환 (파일 이름 규칙 지키기)
 * 2. R2 버킷(sbuckzoa-images)에 파일만 끌어다 올리기
 * 3. 아래 목록에 매장 id와 장수 추가
 */
const OWN_PHOTO_COUNTS: Record<string, number> = {
  "4687": 15, // 여의도한강공원
  "4883": 8, // 스탈릿성수N
};

/** 직접 찍은 사진 주소 목록. 없는 매장이면 null */
export function getOwnPhotos(storeId: string): string[] | null {
  const count = OWN_PHOTO_COUNTS[storeId];
  if (!count) return null;
  return Array.from(
    { length: count },
    (_, i) =>
      `${IMAGE_BASE_URL}/${storeId}-${String(i + 1).padStart(2, "0")}.webp`,
  );
}
