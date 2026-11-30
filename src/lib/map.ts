import { distanceKm, type LatLng } from "@/lib/location";
import type { Store } from "@/lib/stores";
import { groupStoresByRegion, type RegionGroup } from "@/lib/regions";
import starbucksIcon from "@/assets/icons/starbucks.png";

type NaverLatLng = { lat: () => number; lng: () => number };
type NaverListener = object;

export type MapInstance = {
  destroy: () => void;
  getZoom: () => number;
  /** effect: true면 부드럽게 확대·축소 */
  setZoom: (zoom: number, effect?: boolean) => void;
  /** 부드럽게 이동(+확대)하는 애니메이션 */
  morph: (position: NaverLatLng, zoom?: number) => void;
  getCenter: () => NaverLatLng;
  getBounds: () => { getSW: () => NaverLatLng; getNE: () => NaverLatLng };
  addListener: (eventName: string, listener: () => void) => NaverListener;
  removeListener: (listener: NaverListener) => void;
};

type NaverCircle = {
  setCenter: (center: NaverLatLng) => void;
  setVisible: (visible: boolean) => void;
  setMap: (map: MapInstance | null) => void;
};

type NaverMarker = {
  setPosition: (position: NaverLatLng) => void;
  setMap: (map: MapInstance | null) => void;
  getElement: () => HTMLElement;
  setVisible: (visible: boolean) => void;
  addListener: (eventName: string, listener: () => void) => NaverListener;
};

/** 지도 확대 레벨 범위 */
export const DEFAULT_ZOOM = 15;
export const MIN_ZOOM = 7;
export const MAX_ZOOM = 21;
/** 내 위치로 이동할 때 레벨 */
const MY_LOCATION_ZOOM = 16;

type NaverMaps = {
  LatLng: new (latitude: number, longitude: number) => NaverLatLng;
  Size: new (width: number, height: number) => object;
  Point: new (x: number, y: number) => object;
  Map: new (
    element: HTMLElement,
    options: { center: NaverLatLng; zoom: number; minZoom: number; maxZoom: number },
  ) => MapInstance;
  Marker: new (options: {
    map: MapInstance;
    position: NaverLatLng;
    title?: string;
    zIndex?: number;
    clickable?: boolean;
    visible?: boolean;
    icon?: { content: string; size?: object; anchor: object };
  }) => NaverMarker;
  Circle: new (options: {
    map: MapInstance;
    center: NaverLatLng;
    radius: number;
    fillColor: string;
    fillOpacity: number;
    strokeColor: string;
    strokeOpacity: number;
    strokeWeight: number;
    clickable: boolean;
    visible: boolean;
  }) => NaverCircle;
  Event: {
    addListener: (
      target: MapInstance,
      eventName: string,
      listener: (value: number) => void,
    ) => NaverListener;
    removeListener: (listener: NaverListener) => void;
  };
};

declare global {
  interface Window {
    naver?: { maps: NaverMaps };
  }
}

const NAVER_MAP_SCRIPT_ID = "naver-maps-sdk";
/** 기본 위치: 서울 시청 */
const DEFAULT_CENTER = { latitude: 37.5666103, longitude: 126.9783882 };
const naverMapClientId = import.meta.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID as
  | string
  | undefined;

let naverMapsLoader: Promise<NaverMaps> | undefined;

function loadNaverMaps() {
  if (!naverMapClientId) {
    return Promise.reject(
      new Error("NEXT_PUBLIC_NAVER_MAP_CLIENT_ID를 설정해 주세요."),
    );
  }

  if (window.naver?.maps) return Promise.resolve(window.naver.maps);
  if (naverMapsLoader) return naverMapsLoader;

  naverMapsLoader = new Promise<NaverMaps>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = NAVER_MAP_SCRIPT_ID;
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(naverMapClientId)}`;
    script.async = true;
    script.onload = () => {
      if (window.naver?.maps) resolve(window.naver.maps);
      else reject(new Error("네이버 지도 API를 초기화하지 못했습니다."));
    };
    script.onerror = () => {
      naverMapsLoader = undefined;
      script.remove();
      reject(new Error("네이버 지도 API를 불러오지 못했습니다."));
    };
    document.head.appendChild(script);
  });

  return naverMapsLoader;
}

export async function createNaverMap(
  element: HTMLElement,
  signal?: AbortSignal,
  onZoomChange?: (zoom: number) => void,
) {
  const maps = await loadNaverMaps();
  signal?.throwIfAborted();

  const center = new maps.LatLng(
    DEFAULT_CENTER.latitude,
    DEFAULT_CENTER.longitude,
  );
  const map = new maps.Map(element, {
    center,
    zoom: DEFAULT_ZOOM,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
  });

  // 버튼·핀치·휠 등으로 바뀐 레벨을 알려준다
  if (onZoomChange) maps.Event.addListener(map, "zoom_changed", onZoomChange);

  return map;
}

/** 내 위치 마커 크기(px) – index.css의 .my-location-marker와 맞춤 */
const MY_LOCATION_MARKER_SIZE = 64;

const MY_LOCATION_MARKER_HTML = `
  <div class="my-location-marker" aria-label="내 위치">
    <span class="my-location-marker__pulse"></span>
    <span class="my-location-marker__pulse"></span>
    <span class="my-location-marker__dot"></span>
  </div>
`;

const myLocationMarkers = new WeakMap<MapInstance, NaverMarker>();

/** 내 위치 마커를 표시하고 그 위치로 부드럽게 이동한다 (sbuckzoa-app과 같은 마커) */
export function showMyLocation(map: MapInstance, location: LatLng) {
  const maps = window.naver?.maps;
  if (!maps) return;

  const position = new maps.LatLng(location.lat, location.lng);
  const marker = myLocationMarkers.get(map);

  if (marker) {
    marker.setPosition(position);
  } else {
    const size = MY_LOCATION_MARKER_SIZE;
    const created = new maps.Marker({
      map,
      position,
      zIndex: 1000,
      // 클릭을 받지 않음: 나중에 매장 마커와 겹쳐도 매장을 누를 수 있게
      clickable: false,
      icon: {
        content: MY_LOCATION_MARKER_HTML,
        size: new maps.Size(size, size),
        anchor: new maps.Point(size / 2, size / 2),
      },
    });
    // 네이버 지도가 감싸는 바깥 상자까지 클릭 통과
    created.getElement().style.pointerEvents = "none";
    myLocationMarkers.set(map, created);
  }

  map.morph(position, MY_LOCATION_ZOOM);
}

/** 목록에서 고른 매장으로 부드럽게 이동 (지금 레벨이 더 크면 그대로) */
const FOCUS_ZOOM = 17;
export function moveToStore(map: MapInstance, location: LatLng) {
  const maps = window.naver?.maps;
  if (!maps) return;
  map.morph(new maps.LatLng(location.lat, location.lng), Math.max(map.getZoom(), FOCUS_ZOOM));
}

/* ===== 스타벅스 매장 마커 (sbuckzoa-app과 같은 표시 방식) ===== */

/** 매장 마커 크기(px) – index.css의 .store-marker와 맞춤 */
const STORE_MARKER_SIZE = 34;
/** 한 번에 그리는 매장 마커 최대 개수 (버벅임 방지) */
const MAX_VISIBLE_STORES = 300;
/** 이 개수 미만이면 줌과 관계없이 개별 매장 마커를 표시 */
const REGION_CLUSTER_MIN_STORES = 200;
/** 이 줌 이하에서는 매장 대신 지역별 개수 묶음을 표시 (14부터 개별 매장) */
const REGION_MAX_ZOOM = 13;
/** 이 줌 이하에서는 시·도 단위, 12~13은 시·군·구 단위로 묶음 */
const SIDO_MAX_ZOOM = 11;

/** 외부 데이터(매장 이름)를 HTML에 넣기 전에 특수문자 처리 */
function escapeHtml(text: string) {
  return text.replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch,
  );
}

const storeMarkerHtml = (name: string) => `
  <div class="store-marker">
    <span class="store-marker__label">${escapeHtml(name)}</span>
    <div class="store-marker__icon">
      <img src="${starbucksIcon}" alt="" draggable="false" />
    </div>
  </div>
`;

/** 지역 묶음 크기(px): 매장이 많을수록 크게 */
const regionSize = (count: number) =>
  count >= 200 ? 72 : count >= 50 ? 62 : count >= 10 ? 54 : 46;

const regionMarkerHtml = (group: RegionGroup) => {
  const size = regionSize(group.count);
  return `
  <div class="region-cluster" style="width:${size}px;height:${size}px">
    <strong>${group.count.toLocaleString()}</strong>
    <span>${escapeHtml(group.name)}</span>
  </div>
`;
};

/**
 * 매장을 지도에 표시한다. 정리 함수를 돌려준다.
 * - 13레벨 이하: 지역별 매장 수 묶음 (11 이하 시·도, 12~13 시·군·구). 누르면 한 단계 확대
 * - 14레벨 이상: 화면 안 매장만, 가운데에서 가까운 순으로 최대 300개 (이름표 포함)
 * - 지도를 움직일 때마다(idle) 다시 그린다
 */
export function renderStores(
  map: MapInstance,
  stores: Store[],
  onStoreSelect?: (store: Store) => void,
) {
  const maps = window.naver?.maps;
  if (!maps || !stores.length) return () => {};

  const markers = new Map<string, NaverMarker>();
  const regionMarkers = new Map<string, NaverMarker>();
  // 지역 묶음은 매장 목록이 바뀔 때만 한 번 계산
  const regionGroups = {
    sido: groupStoresByRegion(stores, "sido"),
    sigungu: groupStoresByRegion(stores, "sigungu"),
  };

  const clearMarkers = (target: Map<string, NaverMarker>) => {
    for (const marker of target.values()) marker.setMap(null);
    target.clear();
  };

  const renderRegions = (zoom: number) => {
    clearMarkers(markers);
    const groups = zoom <= SIDO_MAX_ZOOM ? regionGroups.sido : regionGroups.sigungu;
    const nextKeys = new Set(groups.map((g) => g.key));

    for (const [key, marker] of regionMarkers) {
      if (!nextKeys.has(key)) {
        marker.setMap(null);
        regionMarkers.delete(key);
      }
    }

    for (const group of groups) {
      if (regionMarkers.has(group.key)) continue;
      const size = regionSize(group.count);
      const position = new maps.LatLng(group.lat, group.lng);
      const marker = new maps.Marker({
        map,
        position,
        title: `${group.name} 스타벅스 ${group.count}곳`,
        zIndex: 100 + group.count,
        icon: {
          content: regionMarkerHtml(group),
          size: new maps.Size(size, size),
          anchor: new maps.Point(size / 2, size / 2),
        },
      });
      // 묶음 클릭 → 그 지역으로 확대 (시·도 → 시·군·구 단계, 시·군·구 → 매장 단계)
      marker.addListener("click", () =>
        map.morph(position, zoom <= SIDO_MAX_ZOOM ? SIDO_MAX_ZOOM + 2 : REGION_MAX_ZOOM + 1),
      );
      regionMarkers.set(group.key, marker);
    }
  };

  const render = () => {
    const zoom = map.getZoom();
    if (stores.length >= REGION_CLUSTER_MIN_STORES && zoom <= REGION_MAX_ZOOM) {
      renderRegions(zoom);
      return;
    }
    clearMarkers(regionMarkers);

    const bounds = map.getBounds();
    const sw = bounds.getSW();
    const ne = bounds.getNE();
    const center = map.getCenter();

    // 화면 안 매장 → 가운데에서 가까운 순으로 최대 N개
    const visible = stores
      .filter(
        (s) => s.lat >= sw.lat() && s.lat <= ne.lat() && s.lng >= sw.lng() && s.lng <= ne.lng(),
      )
      .map((s) => ({ store: s, d: (s.lat - center.lat()) ** 2 + (s.lng - center.lng()) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, MAX_VISIBLE_STORES)
      .map(({ store }) => store);

    const nextIds = new Set(visible.map((s) => s.id));

    // 화면에서 벗어난 마커 제거
    for (const [id, marker] of markers) {
      if (!nextIds.has(id)) {
        marker.setMap(null);
        markers.delete(id);
      }
    }

    // 새로 보이는 매장 마커 추가
    for (const store of visible) {
      if (markers.has(store.id)) continue;
      const marker = new maps.Marker({
        map,
        position: new maps.LatLng(store.lat, store.lng),
        title: store.name,
        zIndex: 100,
        icon: {
          content: storeMarkerHtml(store.name),
          size: new maps.Size(STORE_MARKER_SIZE, STORE_MARKER_SIZE),
          anchor: new maps.Point(STORE_MARKER_SIZE / 2, STORE_MARKER_SIZE / 2),
        },
      });
      if (onStoreSelect) marker.addListener("click", () => onStoreSelect(store));
      markers.set(store.id, marker);
    }
  };

  render();
  const listener = map.addListener("idle", render);

  return () => {
    map.removeListener(listener);
    clearMarkers(markers);
    clearMarkers(regionMarkers);
  };
}

/* ===== 범위 원 + 가운데 점 (커피조아와 같은 디자인) ===== */

/** 범위 원·가운데 점 색 (팝업·마커와 같은 초록) */
const RANGE_COLOR = "#1f5a3c";
/** 범위 원 반지름 (km) – 지금은 표시만 하고 매장을 거르지는 않는다 */
export const RANGE_RADIUS_KM = 1;
/** 범위 원·가운데 점은 이 레벨부터 보인다 */
export const RANGE_MIN_ZOOM = 16;
/** 범위 원 가운데 점 크기(px) */
const CENTER_DOT_SIZE = 5;
const CENTER_DOT_HTML = `<div style="width:${CENTER_DOT_SIZE}px;height:${CENTER_DOT_SIZE}px;border-radius:9999px;background:${RANGE_COLOR};pointer-events:none"></div>`;

/**
 * 지도 중심에 범위 원과 가운데 점을 표시한다. 정리 함수를 돌려준다.
 * - 지도를 움직이는 동안 중심을 따라 같이 움직인다. (내 위치로 이동하면 내 위치가 중심)
 * - 16레벨 이상에서만 보인다.
 */
export function showRangeCircle(map: MapInstance) {
  const maps = window.naver?.maps;
  if (!maps) return () => {};

  const isVisibleLevel = () => map.getZoom() >= RANGE_MIN_ZOOM;

  const circle = new maps.Circle({
    map,
    center: map.getCenter(),
    radius: RANGE_RADIUS_KM * 1000,
    fillColor: RANGE_COLOR,
    fillOpacity: 0.06,
    strokeColor: RANGE_COLOR,
    strokeOpacity: 0.35,
    strokeWeight: 2,
    clickable: false,
    visible: isVisibleLevel(),
  });

  const centerDot = new maps.Marker({
    map,
    position: map.getCenter(),
    clickable: false,
    visible: isVisibleLevel(),
    zIndex: 1,
    icon: {
      content: CENTER_DOT_HTML,
      anchor: new maps.Point(CENTER_DOT_SIZE / 2, CENTER_DOT_SIZE / 2),
    },
  });

  const listeners = [
    maps.Event.addListener(map, "center_changed", () => {
      const center = map.getCenter();
      circle.setCenter(center);
      centerDot.setPosition(center);
    }),
    maps.Event.addListener(map, "zoom_changed", () => {
      const visible = isVisibleLevel();
      circle.setVisible(visible);
      centerDot.setVisible(visible);
    }),
  ];

  return () => {
    for (const listener of listeners) maps.Event.removeListener(listener);
    circle.setMap(null);
    centerDot.setMap(null);
  };
}

/**
 * 지도 이동이 끝날 때마다(idle) 범위 원 안의 매장 수를 알려준다. 정리 함수를 돌려준다.
 * - 원이 보이는 단계(16레벨 이상)가 아니면 null
 */
export function watchRangeCount(
  map: MapInstance,
  stores: Store[],
  onChange: (count: number | null) => void,
) {
  const update = () => {
    if (map.getZoom() < RANGE_MIN_ZOOM) {
      onChange(null);
      return;
    }
    const center = map.getCenter();
    const origin = { lat: center.lat(), lng: center.lng() };
    onChange(stores.filter((store) => distanceKm(origin, store) <= RANGE_RADIUS_KM).length);
  };

  update();
  const listener = map.addListener("idle", update);
  return () => map.removeListener(listener);
}
