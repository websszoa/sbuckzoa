import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { SiteLogo } from "@/components/layout/site-logo";
import { DialogLocation } from "@/components/dialog/dialog-location";
import { StoreTypeMenu } from "@/components/map/store-type-menu";
import { DrawerList } from "@/components/drawer/drawer-list";
import { DrawerDetail } from "@/components/drawer/drawer-detail";
import { useMediaQuery } from "@/hooks/use-media-query";
import { ParkingOptions } from "@/components/map/parking-options";
import type { StoreType } from "@/lib/store-types";
import {
  DEFAULT_PARKING_FEE,
  DEFAULT_PARKING_MIN_SPACES,
  filterStoresByType,
  getStoreListText,
  type ParkingFee,
  type ParkingMinSpaces,
} from "@/lib/store-filters";
import { APP_NAME, APP_SHORT_DESCRIPTION } from "@/lib/constants";
import { fetchStores, type Store } from "@/lib/stores";
import {
  CarFront,
  Coffee,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCw,
  SquareParking,
} from "lucide-react";
import {
  FLOATING_BUTTON_CLASS,
  SettingsMenu,
} from "@/components/layout/settings-menu";
import {
  createNaverMap,
  DEFAULT_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  moveToStore,
  RANGE_RADIUS_KM,
  renderStores,
  showMyLocation,
  showRangeCircle,
  watchRangeCount,
  type MapInstance,
} from "@/lib/map";
import {
  getLocationErrorMessage,
  loadMyLocation,
  requestMyLocation,
  saveMyLocation,
  type LatLng,
} from "@/lib/location";

/** 지도 위에 떠 있는 버튼·창의 공통 스타일 (sbuckzoa-app 색: 흰 배경 + 초록 테두리) */
const PILL = "rounded-full border-2 border-brand bg-white text-brand-dark";
const PILL_HEIGHT = "h-11 sm:h-12";

const zoomButtonClass =
  "size-8 rounded-full bg-brand-100 text-brand hover:bg-brand-cream hover:text-brand disabled:opacity-35 sm:size-9";

export function PageMap({ onHome }: { onHome: () => void }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance>(undefined);
  const [map, setMap] = useState<MapInstance>();
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [error, setError] = useState<string>();
  /** 내 위치 (없으면 기본 위치인 서울 시청을 보여준다) */
  const [myLocation, setMyLocation] = useState<LatLng | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  /** 지도에 표시할 스타벅스 매장 전체 */
  const [stores, setStores] = useState<Store[]>([]);
  /** 매장 데이터를 못 불러왔을 때 안내 + 다시 시도 (숫자를 올리면 다시 받음) */
  const [storesFailed, setStoresFailed] = useState(false);
  const [storesRetry, setStoresRetry] = useState(0);
  /** 하단 가운데 메뉴에서 고른 리스트 (null = 가까운 스타벅스 전체) */
  const [storeType, setStoreType] = useState<StoreType | null>(null);
  /** 주차무료 스타벅스 옵션: 주차 요금 / 최소 주차 대수 / 옵션 창 열림 */
  const [parkingFee, setParkingFee] = useState<ParkingFee>(DEFAULT_PARKING_FEE);
  const [parkingMinSpaces, setParkingMinSpaces] = useState<ParkingMinSpaces>(
    DEFAULT_PARKING_MIN_SPACES,
  );
  const [parkingDtOnly, setParkingDtOnly] = useState(false);
  const [parkingOptionsOpen, setParkingOptionsOpen] = useState(true);
  /** 스타벅스 목록 창 (PC: 왼쪽 패널 / 모바일: 아래 시트) */
  const [storeListOpen, setStoreListOpen] = useState(false);
  /** 매장 정보 창 (PC: 오른쪽 패널 / 모바일: 아래 시트). 닫혀도 매장은 남겨 닫히는 동안 내용 유지 */
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [storeDetailOpen, setStoreDetailOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 640px)");
  /** 범위 원 안의 매장 수 (16레벨 미만이면 null) */
  const [rangeCount, setRangeCount] = useState<number | null>(null);

  /** 고른 리스트에 맞는 매장만 지도·목록에 표시 */
  const visibleStores = useMemo(
    () =>
      filterStoresByType(
        stores,
        storeType,
        parkingFee,
        parkingMinSpaces,
        parkingDtOnly,
      ),
    [stores, storeType, parkingFee, parkingMinSpaces, parkingDtOnly],
  );
  const listText = getStoreListText(
    storeType,
    parkingFee,
    parkingMinSpaces,
    parkingDtOnly,
  );
  /** 주차무료 / DT는 상단 메시지에 전국 매장 수를 보여준다 (sbuckzoa-app과 같음) */
  const showTypeCount =
    stores.length > 0 &&
    (storeType === "free-parking" || storeType === "drive-thru");

  /** 목록을 연 순간의 지도 가운데 (내 위치가 없을 때 "가까운 순" 기준) */
  const [listOrigin, setListOrigin] = useState<LatLng | null>(null);
  const openStoreList = () => {
    const center = map?.getCenter();
    if (center) setListOrigin({ lat: center.lat(), lng: center.lng() });
    setStoreListOpen(true);
  };

  /** 하단 메뉴에서 리스트를 고르면 목록 창을 연다 */
  const handleStoreTypeChange = (value: StoreType | null) => {
    setStoreType(value);
    openStoreList();
  };

  /** 매장을 고르면(목록·마커) 그 매장으로 이동하고 매장 정보 창을 연다.
      모바일은 시트가 겹치지 않게 목록을 닫는다 */
  const handleStoreSelect = (store: Store) => {
    if (map) moveToStore(map, store);
    setSelectedStore(store);
    setStoreDetailOpen(true);
    if (!isDesktop) setStoreListOpen(false);
  };
  // 마커 클릭 핸들러는 ref로 보관 (핸들러가 바뀌어도 마커를 다시 그리지 않게)
  const storeSelectRef = useRef(handleStoreSelect);
  useEffect(() => {
    storeSelectRef.current = handleStoreSelect;
  });

  useEffect(() => {
    const element = mapElement.current;
    const controller = new AbortController();

    if (!element) return;

    createNaverMap(element, controller.signal, setZoom)
      .then((createdMap) => {
        mapRef.current = createdMap;
        setMap(createdMap);
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError")
          return;
        setError(
          reason instanceof Error
            ? reason.message
            : "지도를 불러오지 못했습니다.",
        );
      });

    return () => {
      controller.abort();
      mapRef.current?.destroy();
      mapRef.current = undefined;
      setMap(undefined);
    };
  }, []);

  // 전에 설정한 내 위치가 휴대폰에 저장돼 있으면 불러온다
  useEffect(() => {
    let cancelled = false;
    loadMyLocation().then((saved) => {
      if (!cancelled && saved) setMyLocation(saved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 스타벅스 매장 데이터 불러오기
  useEffect(() => {
    let cancelled = false;
    fetchStores()
      .then((list) => {
        if (!cancelled) {
          setStores(list);
          setStoresFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) setStoresFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [storesRetry]);

  // 매장 마커 / 지역 묶음 표시 (지도를 움직이면 다시 그림)
  useEffect(() => {
    if (!map) return;
    return renderStores(map, visibleStores, (store) =>
      storeSelectRef.current(store),
    );
  }, [map, visibleStores]);

  // 범위 원 + 가운데 점 (지금은 표시만)
  useEffect(() => {
    if (!map) return;
    return showRangeCircle(map);
  }, [map]);

  // 범위 원 안의 매장 수 (지도 이동이 끝날 때마다 다시 셈)
  useEffect(() => {
    if (!map) return;
    return watchRangeCount(map, visibleStores, setRangeCount);
  }, [map, visibleStores]);

  // 내 위치 마커 표시 + 해당 위치로 부드럽게 이동
  useEffect(() => {
    if (map && myLocation) showMyLocation(map, myLocation);
  }, [map, myLocation]);

  /** 팝업의 "내 위치 설정하기": 실패하면 팝업에 보여줄 메시지로 reject */
  const handleConfirmLocation = async () => {
    try {
      const location = await requestMyLocation();
      setMyLocation(location);
      await saveMyLocation(location);
    } catch (e) {
      throw new Error(getLocationErrorMessage(e), { cause: e });
    }
  };

  const changeZoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setZoom(
      Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, map.getZoom() + delta)),
      true,
    );
  };

  /** 16레벨 이상에서 원 안에 매장이 있으면 개수 안내 */
  const hasRangeStores = rangeCount !== null && rangeCount > 0;
  /** "현재 위치 사용" 버튼 없이 안내만 보여줄 때 */
  const showInfoOnly =
    !storesFailed && (showTypeCount || hasRangeStores || myLocation !== null);

  return (
    <main className="relative h-dvh min-h-120 w-full overflow-hidden bg-stone-100">
      {/* isolate: 네이버 지도 내부 요소의 z-index가 버튼·팝업 위로 올라오지 않게 격리 */}
      <div
        ref={mapElement}
        className="isolate h-full w-full"
        aria-label="스타벅스 매장 지도"
      />

      {/* 상단 헤더 */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4">
        <h1 className="sr-only">{`${APP_NAME} | ${APP_SHORT_DESCRIPTION}`}</h1>

        {/* 왼쪽 상단: 로고 (누르면 메뉴) */}
        <div
          className={cn(
            "pointer-events-auto inline-flex shrink-0 items-center px-5 pt-0.5",
            PILL,
            PILL_HEIGHT,
          )}
        >
          <SiteLogo onHome={onHome} />
        </div>

        {/* 메시지창
            - 모바일: 로고 오른쪽 남은 영역을 꽉 채움 (줌 버튼은 숨김)
            - PC: 상단 가운데 */}
        <div
          className={cn(
            "fontzoa-nanum-barunpen-bold pointer-events-auto flex min-w-0 flex-1 items-center gap-2 text-[13px] whitespace-nowrap sm:absolute sm:top-4 sm:left-1/2 sm:flex-none sm:-translate-x-1/2 sm:text-sm",
            showInfoOnly ? "pr-4 pl-1" : "pr-1.5 pl-1",
            PILL,
            PILL_HEIGHT,
          )}
        >
          {/* 왼쪽 아이콘 (sbuckzoa-app처럼 연한 초록 원)
              주차무료일 때는 누르면 주차 옵션 창을 열고 닫는 버튼 */}
          {storeType === "free-parking" && showTypeCount ? (
            <button
              type="button"
              aria-label={
                parkingOptionsOpen ? "주차 옵션 숨기기" : "주차 옵션 보기"
              }
              aria-expanded={parkingOptionsOpen}
              onClick={() => setParkingOptionsOpen((open) => !open)}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-100 text-brand transition-colors hover:bg-brand-cream sm:size-9"
            >
              <SquareParking className="size-4" strokeWidth={2.2} />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand sm:size-9"
            >
              {showTypeCount ? (
                <CarFront className="size-4" strokeWidth={2.2} />
              ) : hasRangeStores ? (
                <Coffee className="size-4" strokeWidth={2.2} />
              ) : myLocation ? (
                <Navigation className="size-4" strokeWidth={2.2} />
              ) : (
                <MapPin className="size-4" strokeWidth={2.2} />
              )}
            </span>
          )}
          <p
            role="status"
            aria-live="polite"
            className="min-w-0 flex-1 truncate"
          >
            {storesFailed ? (
              <>매장 정보를 못 불러왔어요</>
            ) : showTypeCount ? (
              <>
                {storeType === "free-parking"
                  ? `${parkingFee} 주차 · ${parkingMinSpaces}대 이상${parkingDtOnly ? " · DT" : ""} `
                  : "DT 스타벅스 "}
                <span className="text-bean">{visibleStores.length}개</span>
                <span className="hidden sm:inline"> 있어요!</span>
              </>
            ) : hasRangeStores ? (
              <>
                {RANGE_RADIUS_KM}km 안에&nbsp;
                <span className="text-brand">스타벅스</span>{" "}
                <span className="text-bean">{rangeCount}개</span>
                <span className="hidden sm:inline">가 있어요!</span>
              </>
            ) : myLocation ? (
              <>
                내 위치 주변&nbsp;<span className="text-brand">스타벅스</span>
                <span className="hidden sm:inline">를 찾아보세요</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">지금은&nbsp;</span>
                <span className="text-brand">기본 위치</span>입니다.
              </>
            )}
          </p>
          {storesFailed ? (
            <button
              type="button"
              onClick={() => setStoresRetry((n) => n + 1)}
              className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-2.5 text-xs text-white transition-colors outline-none hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/40 sm:h-8 sm:px-3"
            >
              <RotateCw className="size-3.5" />
              다시 시도
            </button>
          ) : (
            !showInfoOnly && (
              <button
                type="button"
                onClick={() => setLocationOpen(true)}
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-2.5 text-xs text-white sm:px-3 transition-colors outline-none hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/40 sm:h-8"
              >
                <LocateFixed className="size-3.5" />
                현재 위치<span className="hidden sm:inline"> 사용</span>
              </button>
            )
          )}
        </div>

        {/* 주차 옵션 창: 메시지창 아래 (모바일 오른쪽 / PC 가운데) */}
        {storeType === "free-parking" &&
          showTypeCount &&
          parkingOptionsOpen && (
            <ParkingOptions
              fee={parkingFee}
              minSpaces={parkingMinSpaces}
              onFeeChange={setParkingFee}
              onMinSpacesChange={setParkingMinSpaces}
              dtOnly={parkingDtOnly}
              onDtOnlyChange={setParkingDtOnly}
              className="pointer-events-auto absolute top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] right-3 sm:top-18 sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
            />
          )}

        {/* 오른쪽 상단: 지도 확대 레벨 (PC만, 모바일은 손가락으로 확대) */}
        <div
          role="group"
          aria-label="지도 확대 레벨"
          className={cn(
            "pointer-events-auto hidden items-center gap-0.5 p-1 sm:inline-flex",
            PILL,
            PILL_HEIGHT,
          )}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeZoom(-1)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="축소"
            title="축소"
            className={zoomButtonClass}
          >
            <Minus className="size-4" />
          </Button>
          <span
            aria-live="polite"
            className="fontzoa-nanum-barunpen-bold min-w-7 text-center text-base tabular-nums"
          >
            <span className="sr-only">레벨 </span>
            {zoom}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeZoom(1)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="확대"
            title="확대"
            className={zoomButtonClass}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </header>

      {/* 왼쪽 하단: 설정 (소개 / 문의하기 메뉴) */}
      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-3 z-10 sm:left-4">
        <SettingsMenu />
      </div>

      {/* 하단 가운데: 리스트 선택 메뉴 (좌우 버튼 자리 피해서) */}
      <div className="pointer-events-none absolute inset-x-16 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 flex justify-center sm:inset-x-20">
        <StoreTypeMenu
          value={storeType}
          onChange={handleStoreTypeChange}
          onOpenList={openStoreList}
          className="pointer-events-auto"
        />
      </div>

      {/* 오른쪽 하단: 내 위치 */}
      <div className="absolute right-3 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 sm:right-4">
        <button
          type="button"
          onClick={() => setLocationOpen(true)}
          aria-label="내 위치 찾기"
          title="내 위치 찾기"
          className={FLOATING_BUTTON_CLASS}
        >
          <LocateFixed className="size-5" />
        </button>
      </div>

      <DrawerDetail
        store={selectedStore}
        open={storeDetailOpen}
        onOpenChange={setStoreDetailOpen}
        myLocation={myLocation}
      />

      <DrawerList
        open={storeListOpen}
        onOpenChange={setStoreListOpen}
        stores={visibleStores}
        key={storeType ?? "all"}
        title={listText.title}
        description={listText.description}
        myLocation={myLocation}
        onStoreSelect={handleStoreSelect}
        selectedId={storeDetailOpen ? selectedStore?.id : undefined}
        showOpened={storeType === "new"}
        // 모바일 "가까운 스타벅스"는 전국 2천여 곳 대신 가까운 50곳만 (오래된 휴대폰에서 느려지지 않게)
        limit={storeType === null && !isDesktop ? 50 : undefined}
        origin={listOrigin}
      />

      <DialogLocation
        open={locationOpen}
        onOpenChange={setLocationOpen}
        onConfirm={handleConfirmLocation}
      />

      {error && (
        <div className="absolute inset-x-5 top-1/2 z-20 -translate-y-1/2 rounded-2xl bg-white p-5 text-center shadow-xl">
          <p className="font-bold text-red-600">지도를 표시할 수 없어요</p>
          <p className="mt-2 text-sm text-stone-600">{error}</p>
        </div>
      )}
    </main>
  );
}
