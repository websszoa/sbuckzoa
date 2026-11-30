import { cn } from "cn";
import { MapPin, X } from "lucide-react";
import { HeroStars } from "@/components/dialog/dialog-hero";
import { StorePhotoSlider } from "@/components/drawer/store-photo-slider";
import { StoreInfo } from "@/components/drawer/store-info";
import { useMediaQuery } from "@/hooks/use-media-query";
import { distanceKm, formatDistance, type LatLng } from "@/lib/location";
import type { Store } from "@/lib/stores";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";

/** 헤더 오른쪽에 흩뿌린 별 위치 (목록 창과 같은 배치) */
const HEADER_STARS = [
  "top-4 right-[30%] size-2",
  "top-[34%] right-[20%] size-2.5",
  "top-[46%] right-[6%] size-4",
  "bottom-6 right-[34%] size-2",
  "bottom-5 right-[10%] size-3",
  "bottom-5 left-[56%] size-2",
];

/**
 * 매장 정보 창 (디자인은 왼쪽 목록 창과 같은 계열)
 * - PC(640px 이상): 오른쪽 패널 (왼쪽 목록과 함께 열 수 있음)
 * - 모바일: 아래에서 올라오는 시트
 */
export function DrawerDetail({
  store,
  open,
  onOpenChange,
  myLocation,
}: {
  store: Store | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  myLocation: LatLng | null;
}) {
  const isDesktop = useMediaQuery("(min-width: 640px)");

  return (
    <Drawer
      open={open && store !== null}
      onOpenChange={onOpenChange}
      swipeDirection={isDesktop ? "right" : "down"}
      modal={!isDesktop}
      // PC에서는 지도를 눌러도 닫히지 않게 해서 다른 매장을 바로 눌러 볼 수 있게
      disablePointerDismissal={isDesktop}
    >
      <DrawerContent
        className={cn(
          "overflow-hidden border-0 bg-[#fbfaf7] text-brand-dark shadow-none [--drawer-bleed-background:#fbfaf7]",
          // 안쪽 내용은 모서리를 직접 깎지 않고 바깥 패널이 잘라 준다 (목록 창과 같음)
          "**:data-[slot=drawer-content]:rounded-none",
          // 모바일 시트
          "data-[swipe-direction=down]:mx-3 data-[swipe-direction=down]:rounded-t-[32px] data-[swipe-direction=down]:border-t-0 data-[swipe-direction=down]:[--drawer-content-max-height:85dvh]",
          // PC 패널: 오른쪽, 상단 버튼 아래 ~ 하단 버튼 위, 초록 테두리
          "data-[swipe-direction=right]:top-16 data-[swipe-direction=right]:bottom-18 data-[swipe-direction=right]:[--drawer-inset:1rem] data-[swipe-direction=right]:[--drawer-content-width:min(24rem,calc(100vw-2rem))] data-[swipe-direction=right]:rounded-3xl data-[swipe-direction=right]:border-2 data-[swipe-direction=right]:border-brand data-[swipe-direction=right]:after:hidden",
        )}
      >
        {store && (
          <StoreDetail key={store.id} store={store} myLocation={myLocation} />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function StoreDetail({
  store,
  myLocation,
}: {
  store: Store;
  myLocation: LatLng | null;
}) {
  const distance = myLocation ? distanceKm(myLocation, store) : null;

  return (
    // 헤더까지 함께 스크롤: 사진이 헤더 아래로 걸쳐 보이게 하려고
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {/* ===== 초록 헤더 (목록 창과 같은 디자인) ===== */}
      <header className="relative isolate z-10 bg-brand px-5 pt-9 pb-14 text-white">
        <HeroStars positions={HEADER_STARS} className="-z-10" />

        <div className="flex flex-wrap items-center gap-1.5 pr-10">
          <span className="fontzoa-nanum-barunpen-regular mr-0.5 text-[11px] tracking-[0.14em] text-brand-cream">
            STARBUCKS
          </span>
        </div>

        <DrawerTitle className="fontzoa-nanum-barunpen-bold mt-1 pr-10 text-[27px] leading-tight tracking-[-0.02em] text-white">
          {store.name}점
        </DrawerTitle>

        <div className="mt-1 flex items-start justify-between gap-3">
          <DrawerDescription className="fontzoa-nanum-barunpen-regular flex min-w-0 items-start gap-1.5 text-[12px] leading-relaxed text-white">
            <MapPin
              className="mt-0.5 size-3.5 shrink-0 text-brand-gold"
              strokeWidth={2}
            />
            <span>{store.address || "주소 정보가 없어요"}</span>
          </DrawerDescription>
          {distance !== null && (
            <span className="fontzoa-nanum-barunpen-regular shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] leading-4 whitespace-nowrap text-white tabular-nums">
              {formatDistance(distance)}
            </span>
          )}
        </div>

        <DrawerClose
          aria-label="닫기"
          className="absolute top-8 right-5 grid size-8 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X className="size-4" strokeWidth={2.5} />
        </DrawerClose>
      </header>

      {/* ===== 본문 ===== */}
      <div className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {/* 사진: 헤더 아래로 반쯤 걸쳐 보이게 (목록 창 검색창과 같은 배치) */}
        <div className="-mt-10 mb-6">
          <StorePhotoSlider images={store.images} name={store.name} />
        </div>

        {/* 설명: 한눈에 보기 · 바로가기 · 소개 · 주차 · 찾아가는 길 · 편의 서비스 */}
        <StoreInfo store={store} />
      </div>
    </div>
  );
}
