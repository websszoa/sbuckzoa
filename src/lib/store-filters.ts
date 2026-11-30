import { isMustVisitStore, isStudyStore } from "@/lib/must-visit-stores";
import type { StoreType } from "@/lib/store-types";
import type { Store } from "@/lib/stores";

/** 주차 요금 / 최소 주차 대수 선택지 (sbuckzoa-app과 같음) */
export type ParkingFee = "무료" | "조건부무료" | "유료";
export type ParkingMinSpaces = 5 | 10 | 30 | 50;

export const PARKING_FEES: ParkingFee[] = ["무료", "조건부무료", "유료"];
export const PARKING_MIN_SPACES: ParkingMinSpaces[] = [5, 10, 30, 50];

export const DEFAULT_PARKING_FEE: ParkingFee = "무료";
export const DEFAULT_PARKING_MIN_SPACES: ParkingMinSpaces = 5;

/** "주차 30대" 같은 문구에서 숫자만 꺼낸다. 없으면 null */
function getParkingSpaces(store: Store) {
  const match = store.parking?.spaces?.match(/[\d,]+/);
  return match ? Number(match[0].replaceAll(",", "")) : null;
}

/** 날짜 → "2026-11-30" (기기 시간 기준, 데이터의 opened 값과 같은 형식) */
export const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** 새로 생긴 스타벅스 범위 (개월) */
export const NEW_STORE_MONTHS = 2;

/**
 * 새로 생긴 스타벅스: 오늘부터 NEW_STORE_MONTHS(2)달 전까지 문을 연 매장
 * (데이터에 오픈 날짜가 오늘 이후인 "오픈 예정" 매장도 포함)
 */
export function isNewStore(store: Store, now = new Date()) {
  const since = new Date(now);
  since.setMonth(since.getMonth() - NEW_STORE_MONTHS);
  return !!store.opened && store.opened >= toIsoDate(since);
}

/** 고른 리스트에 맞는 매장만 남긴다 (null = 전체) */
export function filterStoresByType(
  stores: Store[],
  type: StoreType | null,
  parkingFee: ParkingFee,
  parkingMinSpaces: ParkingMinSpaces,
  /** 주차 옵션의 "DT점": 켜면 드라이브스루 매장만 */
  parkingDtOnly = false,
) {
  switch (type) {
    case "free-parking":
      return stores.filter((store) => {
        const spaces = getParkingSpaces(store);
        return (
          store.parking?.fee === parkingFee &&
          spaces !== null &&
          spaces >= parkingMinSpaces &&
          (!parkingDtOnly || store.type.includes("DT"))
        );
      });
    case "drive-thru":
      return stores.filter((store) => store.type.includes("DT"));
    case "study":
      return stores.filter(isStudyStore);
    case "top-100":
      return stores.filter(isMustVisitStore);
    case "new": {
      const now = new Date();
      return stores.filter((store) => isNewStore(store, now));
    }
    default:
      return stores;
  }
}

/** 목록 창 제목·설명 (sbuckzoa-app과 같은 문구) */
export function getStoreListText(
  type: StoreType | null,
  parkingFee: ParkingFee,
  parkingMinSpaces: ParkingMinSpaces,
  parkingDtOnly = false,
): { title: string; description?: string } {
  switch (type) {
    case "free-parking":
      return {
        title: `${parkingFee} 주차${parkingDtOnly ? " DT" : ""} 스타벅스`,
        description: `${parkingFee} 주차 · ${parkingMinSpaces}대 이상${parkingDtOnly ? " · DT" : ""} 가능한 매장만 모았어요`,
      };
    case "drive-thru":
      return {
        title: "DT 스타벅스",
        description: "드라이브스루 매장만 모았어요",
      };
    case "study":
      return {
        title: "노트북 하기 좋은 스타벅스",
        description: "공부와 작업에 집중하기 좋은 매장만 모았어요",
      };
    case "top-100":
      return {
        title: "한 번쯤 가봐야 할 스타벅스",
        description: "특별한 매력의 103개 매장을 만나보세요",
      };
    case "new":
      return {
        title: "새로 생긴 스타벅스",
        description: "두 달 이내에 문을 연 매장을 최근 순으로 모았어요",
      };
    default:
      // 설명은 목록 창 기본값 (내 위치가 있으면 "가까운 순", 없으면 "매장명 순")
      return { title: "가까운 스타벅스" };
  }
}
