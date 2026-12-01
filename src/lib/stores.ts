import { getOwnPhotos } from "@/lib/store-photos";

// 스타벅스 매장 데이터 (websszoa/data-starbucks)
const STORES_URL =
  "https://cdn.jsdelivr.net/gh/websszoa/data-starbucks@main/starbucks/stores.json";

/** 주차 정보 (값이 없으면 null) */
export type StoreParking = {
  /** "주차가능" | "주차불가능" */
  available: string | null;
  /** "무료" | "조건부무료" | "유료" */
  fee: string | null;
  location: string | null;
  spaces: string | null;
  condition: string | null;
  /** 초과 요금 ("초과 시 10분당 300원") */
  method: string | null;
  /** 정산 방법 ("주차차단기 운영으로 파트너에게 요청") */
  payment: string | null;
  memo: string | null;
  /** 원본 주차 안내 문구 ("1.주차가능 2.주차장위치-..." 형식) */
  raw: string | null;
};

/** 앱에서 쓰는 매장 정보 (원본 JSON에서 필요한 필드만) */
export type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** "DT" | "리저브" | "워크스루" | "커뮤니티스토어" */
  type: string[];
  description: string | null;
  directions: string | null;
  opened: string | null;
  view: string[];
  smoking: string | null;
  pet: string | null;
  phone: string | null;
  services: string[];
  parking: StoreParking | null;
  images: string[];
};

type StoresResponse = {
  count: number;
  item: unknown[];
};

const str = (v: unknown) =>
  typeof v === "string" && v.trim() ? v.trim() : null;
const strList = (v: unknown) =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "")
    : [];

function toStore(raw: unknown): Store | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.lat !== "number" || typeof r.lng !== "number") return null;
  if (typeof r.id !== "string" || typeof r.name !== "string") return null;

  const p =
    r.parking && typeof r.parking === "object"
      ? (r.parking as Record<string, unknown>)
      : null;

  return {
    id: r.id,
    name: r.name,
    address: str(r.address) ?? "",
    lat: r.lat,
    lng: r.lng,
    type: strList(r.type),
    description: str(r.description),
    directions: str(r.directions),
    opened: str(r.opened),
    view: strList(r.view),
    smoking: str(r.smoking),
    pet: str(r.pet),
    phone: str(r.phone),
    services: strList(r.services),
    parking: p
      ? {
          available: str(p.available),
          fee: str(p.fee),
          location: str(p.location),
          spaces: str(p.spaces),
          condition: str(p.condition),
          method: str(p.method),
          payment: str(p.payment),
          memo: str(p.memo),
          raw: str(p.raw),
        }
      : null,
    // 직접 찍은 사진(R2)이 있으면 그걸 먼저, 없으면 스타벅스 공식 사진
    // (http 이미지는 https로: 앱 웹뷰 혼합 콘텐츠 차단 방지)
    images:
      getOwnPhotos(r.id) ??
      strList(r.images).map((url) => url.replace(/^http:\/\//, "https://")),
  };
}

let storesPromise: Promise<Store[]> | null = null;

/** 전체 매장 목록을 한 번만 받아와서 재사용합니다. */
export function fetchStores(): Promise<Store[]> {
  if (!storesPromise) {
    storesPromise = fetch(STORES_URL)
      .then((res) => {
        if (!res.ok)
          throw new Error(`매장 정보를 불러오지 못했어요. (${res.status})`);
        return res.json() as Promise<StoresResponse>;
      })
      .then((data) =>
        (Array.isArray(data.item) ? data.item : [])
          .map(toStore)
          .filter((store): store is Store => store !== null),
      )
      .catch((error: unknown) => {
        storesPromise = null; // 실패하면 다음에 다시 시도할 수 있게
        throw error;
      });
  }
  return storesPromise;
}
