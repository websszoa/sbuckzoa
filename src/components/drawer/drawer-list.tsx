import { useMemo, useState } from "react";
import { ChevronRight, MapPin, Search, X } from "lucide-react";
import { cn } from "cn";
import { HeroStars } from "@/components/dialog/dialog-hero";
import { useMediaQuery } from "@/hooks/use-media-query";
import { distanceKm, formatDistance, type LatLng } from "@/lib/location";
import type { Store } from "@/lib/stores";
import { toIsoDate } from "@/lib/store-filters";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";

/** 헤더 오른쪽에 흩뿌린 별 위치 */
const HEADER_STARS = [
  "top-4 right-[30%] size-2",
  "top-[34%] right-[20%] size-2.5",
  "top-[46%] right-[6%] size-4",
  "bottom-6 right-[34%] size-2",
  "bottom-5 right-[10%] size-3",
  "bottom-5 left-[56%] size-2",
];

/**
 * 스타벅스 목록 창 (리스트 디자인은 sbuckzoa-app과 같음): 검색 + 가까운 순 정렬
 * - PC(640px 이상): 왼쪽 패널 (지도를 보면서 목록을 볼 수 있음)
 * - 모바일: 아래에서 올라오는 시트
 */
export function DrawerList({
  open,
  onOpenChange,
  stores,
  title,
  description,
  myLocation,
  onStoreSelect,
  selectedId,
  showOpened = false,
  limit,
  origin,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stores: Store[];
  title: string;
  description?: string;
  myLocation: LatLng | null;
  onStoreSelect: (store: Store) => void;
  /** 지금 매장 정보 창에 열려 있는 매장 (마우스를 올렸을 때와 같은 모양으로 표시) */
  selectedId?: string;
  /** 새로 생긴 스타벅스: 최근 오픈 순으로 정렬하고 오픈일을 붙인다 */
  showOpened?: boolean;
  /** 검색하지 않을 때 가까운 순으로 이 개수만 보여준다 (모바일 "가까운 스타벅스" 50곳) */
  limit?: number;
  /** 내 위치가 없을 때 가까운 순의 기준 (목록을 연 순간의 지도 가운데) */
  origin?: LatLng | null;
}) {
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");

  /** 가까운 순 기준: 내 위치 → 없으면 지도 가운데 */
  const sortOrigin = myLocation ?? origin ?? null;
  const keyword = query.trim().toLocaleLowerCase("ko-KR");
  /** 검색어가 없을 때만 개수 제한 (검색은 전국에서) */
  const limited = limit !== undefined && !keyword && stores.length > limit;

  const list = useMemo(() => {
    const sorted = stores
      .filter(
        (store) =>
          !keyword ||
          store.name.toLocaleLowerCase("ko-KR").includes(keyword) ||
          store.address.toLocaleLowerCase("ko-KR").includes(keyword),
      )
      .map((store) => ({
        store,
        // 거리 뱃지는 내 위치가 있을 때만 (지도 가운데에서 잰 거리는 헷갈리니까)
        distance: myLocation ? distanceKm(myLocation, store) : null,
        order: sortOrigin ? distanceKm(sortOrigin, store) : null,
      }))
      .sort((a, b) =>
        showOpened
          ? (b.store.opened ?? "").localeCompare(a.store.opened ?? "")
          : a.order !== null && b.order !== null
            ? a.order - b.order
            : a.store.name.localeCompare(b.store.name, "ko-KR"),
      );
    return limited ? sorted.slice(0, limit) : sorted;
  }, [keyword, limit, limited, myLocation, sortOrigin, stores, showOpened]);
  const todayIso = toIsoDate(new Date());

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection={isDesktop ? "left" : "down"}
      modal={!isDesktop}
      // PC에서는 지도를 눌러도 닫히지 않게 해서 목록을 보면서 지도를 움직일 수 있게
      disablePointerDismissal={isDesktop}
    >
      <DrawerContent
        className={cn(
          "overflow-hidden border-0 bg-[#fbfaf7] text-brand-dark shadow-none [--drawer-bleed-background:#fbfaf7]",
          // 안쪽 내용은 모서리를 직접 깎지 않고 바깥 패널(overflow-hidden)이 잘라 준다.
          // (안쪽이 바깥 반지름을 그대로 물려받으면 테두리 두께만큼 곡선이 어긋나 모서리에 배경이 비침)
          "**:data-[slot=drawer-content]:rounded-none",
          // 모바일 시트
          "data-[swipe-direction=down]:mx-3 data-[swipe-direction=down]:rounded-t-[32px] data-[swipe-direction=down]:border-t-0 data-[swipe-direction=down]:[--drawer-content-max-height:85dvh]",
          // PC 패널: 상단 버튼 아래 ~ 하단 버튼 위, 초록 테두리
          "data-[swipe-direction=left]:top-16 data-[swipe-direction=left]:bottom-18 data-[swipe-direction=left]:[--drawer-inset:1rem] data-[swipe-direction=left]:[--drawer-content-width:min(24rem,calc(100vw-2rem))] data-[swipe-direction=left]:rounded-3xl data-[swipe-direction=left]:border-2 data-[swipe-direction=left]:border-brand data-[swipe-direction=left]:after:hidden",
        )}
      >
        <header className="relative isolate z-10 shrink-0 bg-brand px-5 pt-9 pb-14 text-white">
          <HeroStars positions={HEADER_STARS} className="-z-10" />

          <span className="fontzoa-nanum-barunpen-regular text-[11px] tracking-[0.14em] text-brand-cream">
            STARBUCKS
          </span>

          <DrawerTitle className="fontzoa-nanum-barunpen-bold mt-1 pr-10 text-[27px] leading-tight tracking-[-0.02em] text-white">
            {title}
          </DrawerTitle>

          <div className="mt-1 flex items-start justify-between gap-3">
            <DrawerDescription className="fontzoa-nanum-barunpen-regular flex min-w-0 items-start gap-1.5 text-[12px] leading-relaxed text-white">
              <MapPin
                className="mt-0.5 size-3.5 shrink-0 text-brand-gold"
                strokeWidth={2}
              />
              <span>
                {description ??
                  (myLocation
                    ? "내 위치에서 가까운 순으로 보여드려요"
                    : "매장명 순으로 보여드려요")}
              </span>
            </DrawerDescription>
            <span className="fontzoa-nanum-barunpen-regular shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] leading-4 whitespace-nowrap text-white tabular-nums">
              {limited
                ? `가까운 ${limit}곳`
                : `총 ${stores.length.toLocaleString()}개 매장`}
            </span>
          </div>

          {/* 검색창: 헤더 아래로 반쯤 걸쳐 보이게 */}
          <div className="relative z-10 -mt-0.75 -mb-14 translate-y-6 rounded-full border-3 border-brand">
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                setQuery(searchText.trim());
              }}
              className="flex h-11 items-center gap-2 rounded-full bg-white pr-1 pl-3.5 text-brand-dark"
            >
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="매장명이나 주소로 검색"
                aria-label="매장명이나 주소로 검색"
                className="fontzoa-nanum-barunpen-regular min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {searchText && (
                <button
                  type="button"
                  aria-label="검색어 지우기"
                  onClick={() => {
                    setSearchText("");
                    setQuery("");
                  }}
                  className="grid size-6 cursor-pointer place-items-center rounded-full bg-brand/10 text-brand"
                >
                  <X className="size-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="fontzoa-nanum-barunpen-bold flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-brand px-3 text-xs text-white transition-colors hover:bg-brand-dark"
              >
                <Search className="size-3.5" strokeWidth={2.2} />
                검색
              </button>
            </form>
          </div>

          <DrawerClose
            aria-label="닫기"
            className="absolute top-8 right-5 grid size-8 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="size-4" strokeWidth={2.5} />
          </DrawerClose>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-7 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {list.length > 0 ? (
            <ul className="mt-6 space-y-2">
              {list.map(({ store, distance }) => (
                <li key={store.id}>
                  <button
                    type="button"
                    onClick={() => onStoreSelect(store)}
                    aria-current={store.id === selectedId || undefined}
                    className={cn(
                      "group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-brand-cream bg-white px-4 py-3 text-left transition-colors hover:border-brand hover:bg-brand-cream-50 active:bg-brand-100",
                      // 선택된 매장: 마우스를 올렸을 때와 같은 모양
                      store.id === selectedId &&
                        "border-brand bg-brand-cream-50",
                    )}
                  >
                    <StoreThumb store={store} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="fontzoa-nanum-barunpen-bold truncate text-[15px] text-brand-dark">
                          {store.name}점
                        </span>
                        {showOpened && store.opened && (
                          <OpenedBadge
                            opened={store.opened}
                            upcoming={store.opened > todayIso}
                          />
                        )}
                        {distance !== null && (
                          <span className="fontzoa-nanum-barunpen-regular shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[10px] text-brand tabular-nums">
                            {formatDistance(distance)}
                          </span>
                        )}
                      </span>
                      <span className="fontzoa-nanum-barunpen-regular mt-1 block truncate text-xs text-muted-foreground">
                        {store.address || "주소 정보가 없어요"}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-brand/50 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fontzoa-nanum-barunpen-regular grid h-48 place-items-center text-center text-sm text-muted-foreground">
              {stores.length === 0
                ? "매장 정보를 불러오는 중이에요"
                : "검색 결과가 없어요"}
            </div>
          )}
          {list.length > 0 && limited && (
            <p className="fontzoa-nanum-barunpen-regular mt-4 text-center text-xs leading-relaxed text-muted-foreground">
              가까운 {limit}곳만 보여드려요.
              <br />
              다른 매장은 위에서 검색해 보세요.
            </p>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** 매장 대표 사진 (사진이 없거나 못 불러오면 지도 핀 아이콘) */
function StoreThumb({ store }: { store: Store }) {
  const [failed, setFailed] = useState(false);
  const src = store.images[0];

  if (!src || failed) {
    return (
      <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand">
        <MapPin className="size-5" strokeWidth={2} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={56}
      height={56}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-14 shrink-0 rounded-xl bg-brand-100 object-cover"
    />
  );
}

/** "2026-11-27" → "11.27 오픈" / 오늘 이후면 "12.3 오픈 예정" */
function OpenedBadge({
  opened,
  upcoming,
}: {
  opened: string;
  upcoming: boolean;
}) {
  const [, m, d] = opened.split("-");
  return (
    <span
      className={cn(
        "fontzoa-nanum-barunpen-bold shrink-0 rounded-full px-2 py-0.5 text-[10px] tabular-nums",
        upcoming ? "bg-brand-gold text-brand-dark" : "bg-bean/10 text-bean",
      )}
    >
      {Number(m)}.{Number(d)} 오픈{upcoming && " 예정"}
    </span>
  );
}
