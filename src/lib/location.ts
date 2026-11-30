import { Accuracy, Device, Storage } from "@apps-in-toss/web-framework";

export type LatLng = { lat: number; lng: number };

/** 기기 저장소 키 (서버로 보내지 않고 휴대폰에만 저장) */
const STORAGE_KEY = "my-location";

/** 사용자가 위치 권한을 거부했을 때 */
export class LocationDeniedError extends Error {
  constructor() {
    super("위치 권한이 꺼져 있어요. 설정에서 위치 권한을 허용해 주세요.");
    this.name = "LocationDeniedError";
  }
}

/**
 * 현재 위치를 한 번 가져옵니다. (계속 추적하지 않음)
 *
 * cafezoa-app과 같은 방식으로 브라우저 위치 API(navigator.geolocation)를 우선 사용합니다.
 * - 개발 서버에서도 실제 위치가 나옴 (토스 SDK는 devtools가 가짜 위치로 대체함)
 * - 브라우저 API를 쓸 수 없는 환경(비보안 http 등)에서만 토스 SDK로 대체
 */
export async function requestMyLocation(): Promise<LatLng> {
  if ("geolocation" in navigator && window.isSecureContext) {
    return getBrowserLocation();
  }
  return getTossLocation();
}

/** 브라우저 위치 API */
function getBrowserLocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) =>
        reject(
          error.code === error.PERMISSION_DENIED
            ? new LocationDeniedError()
            : new Error(error.message),
        ),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}

/** 토스 SDK 위치 API (권한 확인 → 필요하면 요청 → 조회) */
async function getTossLocation(): Promise<LatLng> {
  const getLocation = Device.getLocation;

  let permission = await getLocation.getPermission();
  if (permission !== "allowed") {
    permission = await getLocation.openPermissionDialog();
  }
  if (permission !== "allowed") throw new LocationDeniedError();

  const { coords } = await getLocation({ accuracy: Accuracy.Balanced });
  return { lat: coords.latitude, lng: coords.longitude };
}

/**
 * 마지막으로 설정한 내 위치를 기기 저장소에 저장합니다.
 * 토스 앱 안에서는 토스 저장소, 일반 웹(Cloudflare Pages 등)에서는 브라우저 저장소(localStorage)를 쓴다.
 * 저장에 실패해도 위치 찾기 자체는 성공으로 둔다 (다음 방문 때 다시 찾으면 됨).
 */
export async function saveMyLocation(location: LatLng): Promise<void> {
  const value = JSON.stringify(location);
  try {
    await Storage.setItem(STORAGE_KEY, value);
  } catch {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // 저장 공간을 쓸 수 없는 환경(사생활 보호 모드 등)
    }
  }
}

/** 토스 저장소 → 없으면 브라우저 저장소에서 읽는다 */
async function readSavedLocation(): Promise<string | null> {
  try {
    const raw = await Storage.getItem(STORAGE_KEY);
    if (raw) return raw;
  } catch {
    // 토스 앱 밖
  }
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** 기기 저장소에 저장된 내 위치를 불러옵니다. 없으면 null. */
export async function loadMyLocation(): Promise<LatLng | null> {
  try {
    const raw = await readSavedLocation();
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as LatLng).lat === "number" &&
      typeof (parsed as LatLng).lng === "number"
    ) {
      return parsed as LatLng;
    }
    return null;
  } catch {
    return null;
  }
}

/** 사용자에게 보여줄 에러 메시지 */
export function getLocationErrorMessage(error: unknown): string {
  if (error instanceof LocationDeniedError) return error.message;
  return "위치를 가져오지 못했어요. 잠시 후 다시 시도해 주세요.";
}

/** 두 좌표 사이 거리(km, 직선거리) */
export function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** 거리 표시: 1km 미만은 m, 그 이상은 소수 첫째 자리 km */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}
