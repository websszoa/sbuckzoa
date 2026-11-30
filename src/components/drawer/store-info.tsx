import type { ReactNode } from "react";
import {
  Accessibility,
  Bike,
  Building2,
  CalendarDays,
  CreditCard,
  CupSoda,
  MapPinned,
  Moon,
  Mountain,
  PawPrint,
  Phone,
  PlugZap,
  Quote,
  Route,
  ShieldCheck,
  Sparkles,
  SquareParking,
  TrainFront,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import type { Store, StoreParking } from "@/lib/stores";
import { openExternal } from "@/lib/external";

/** 목록 카드와 같은 흰 카드 */
const CARD = "rounded-2xl border border-brand-cream bg-white";

/* ===== 편의 서비스: 데이터 표기 → 읽기 쉬운 말 + 아이콘 ===== */

const SERVICE_INFO: Record<string, { label: string; icon: LucideIcon }> = {
  "21시이후영업": { label: "밤 9시 이후에도 영업", icon: Moon },
  패스트서브: { label: "빠른 주문", icon: Zap },
  딜리버스: { label: "배달 주문", icon: Bike },
  현금없는매장: { label: "현금 없는 매장", icon: CreditCard },
  장애인편의시설: { label: "장애인 편의시설", icon: Accessibility },
  위생등급인증: { label: "위생등급 인증", icon: ShieldCheck },
  공기청정기: { label: "공기청정기", icon: Wind },
  전기차충전: { label: "전기차 충전", icon: PlugZap },
  나이트로콜드브루: { label: "나이트로 콜드 브루", icon: CupSoda },
  펫존: { label: "반려동물 동반", icon: PawPrint },
  지하철인접: { label: "지하철역 근처", icon: TrainFront },
};

/** 매장이 있는 곳 종류 (서비스 목록에 섞여 있음) */
const PLACE_LABEL: Record<string, string> = {
  입점: "건물 안",
  병원: "병원",
  대학가: "대학가",
  "터미널·기차역": "터미널·기차역",
  해안가: "해안가",
  리조트: "리조트",
  공항: "공항",
};

/** "1.주차가능\n2.주차장 위치- ..." → 번호를 뗀 줄 목록 */
function cleanLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*\d+\s*\.\s*/, "").trim())
    .filter(Boolean);
}

/** "2024-11-14" → "2024년 11월 14일" */
function formatOpened(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return y && m && d ? `${y}년 ${m}월 ${d}일` : date;
}

/**
 * 매장 정보 창 본문 (사진 아래)
 * 1. 매장 소개
 * 2. 네이버 지도 | 카카오 지도 바로가기 · 주차 안내 · 찾아가는 길 · 편의 서비스 · 매장 정보
 */
export function StoreInfo({ store }: { store: Store }) {
  const services = store.services.filter((s) => !(s in PLACE_LABEL));
  const places = store.services.filter((s) => s in PLACE_LABEL);
  const directions = store.directions ? cleanLines(store.directions) : [];

  return (
    <div className="mt-3 space-y-3">
      {store.description && (
        <figure className={cn(CARD, "relative px-4 pt-4 pb-3.5")}>
          <Quote
            aria-hidden="true"
            className="absolute -top-2.5 left-3.5 size-5 fill-brand-gold text-brand-gold"
          />
          <blockquote className="fontzoa-nanum-barunpen-regular text-[13px] leading-relaxed break-keep text-brand">
            {store.description}
          </blockquote>
        </figure>
      )}

      <MapLinks store={store} />

      <ParkingSection parking={store.parking} />

      {directions.length > 0 && (
        <Section icon={Route} title="찾아가는 길">
          <ul className="space-y-1.5">
            {directions.map((line, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.75 size-1.5 shrink-0 rounded-full bg-brand/40" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(services.length > 0 || store.view.length > 0 || places.length > 0) && (
        <Section icon={Sparkles} title="이런 점이 좋아요">
          {/* 편의 서비스 · 전망 · 매장 위치 종류를 모두 같은 2열 칸으로 */}
          <ul className="grid grid-cols-2 gap-1.5">
            {[
              ...services.map((service) => ({
                key: service,
                ...(SERVICE_INFO[service] ?? {
                  label: service,
                  icon: Sparkles,
                }),
              })),
              ...store.view.map((view) => ({
                key: `view:${view}`,
                label: `${view} 뷰`,
                icon: Mountain,
              })),
              ...places.map((place) => ({
                key: `place:${place}`,
                label: PLACE_LABEL[place],
                icon: MapPinned,
              })),
            ].map(({ key, label, icon: Icon }) => (
              <li
                key={key}
                className="flex items-center gap-2 rounded-xl bg-brand-50 px-2.5 py-2 text-brand-dark"
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-brand"
                  strokeWidth={2}
                />
                <span className="leading-tight">{label}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(store.opened || store.phone) && (
        <Section icon={Building2} title="매장 정보">
          <dl className="space-y-1.5">
            {store.opened && (
              <InfoLine icon={CalendarDays} label="오픈">
                {formatOpened(store.opened)}
              </InfoLine>
            )}
            {store.phone && (
              <InfoLine icon={Phone} label="전화">
                {store.phone}
              </InfoLine>
            )}
          </dl>
        </Section>
      )}
    </div>
  );
}

/* ===== 지도 앱 바로가기 ===== */

/** 네이버 지도 | 카카오 지도: 이 매장 위치를 지도 서비스에서 열기 */
function MapLinks({ store }: { store: Store }) {
  const label = `스타벅스 ${store.name}점`;
  const links = [
    {
      name: "네이버 지도",
      href: `https://map.naver.com/p/search/${encodeURIComponent(label)}`,
    },
    {
      // 카카오맵: 이름과 좌표로 핀을 꽂아 연다
      name: "카카오 지도",
      href: `https://map.kakao.com/link/map/${encodeURIComponent(label)},${store.lat},${store.lng}`,
    },
  ];

  return (
    <div className="flex overflow-hidden rounded-2xl border border-brand-cream bg-white">
      {links.map(({ name, href }, i) => (
        <a
          key={name}
          href={href}
          // 토스 앱 웹뷰에서도 열리도록 SDK로 연다 (일반 브라우저는 새 창)
          onClick={(event) => {
            event.preventDefault();
            void openExternal(href);
          }}
          className={cn(
            "fontzoa-nanum-barunpen-bold flex h-11 flex-1 items-center justify-center gap-1.5 text-[13px] text-brand transition-colors hover:bg-brand-100",
            i > 0 && "border-l border-brand-cream",
          )}
        >
          <MapPinned className="size-4" strokeWidth={2.2} />
          {name}
        </a>
      ))}
    </div>
  );
}

/* ===== 3. 주차 안내 ===== */

function ParkingSection({ parking }: { parking: StoreParking | null }) {
  if (!parking?.available && !parking?.raw) return null;

  const canPark = parking.available === "주차가능";
  const rows: [string, string | null][] = [
    ["주차 대수", parking.spaces],
    ["주차장 위치", parking.location],
    ["무료 조건", parking.condition],
    ["초과 요금", parking.method?.replace(/^초과\s*시\s*/, "") ?? null],
    ["정산 방법", parking.payment],
  ];
  const details = rows.filter((row): row is [string, string] => !!row[1]);
  // 정리된 칸이 하나도 없으면 원본 안내 문구를 번호만 떼고 보여준다
  const notes = parking.memo
    ? cleanLines(parking.memo.replaceAll(" / ", "\n"))
    : details.length === 0 && parking.raw
      ? cleanLines(parking.raw).filter(
          (line) => !/^주차\s*(불)?가능$/.test(line),
        )
      : [];

  return (
    <Section
      icon={SquareParking}
      title="주차 안내"
      badge={
        <span
          className={cn(
            "fontzoa-nanum-barunpen-bold rounded-full px-2.5 py-0.5 text-[11px]",
            canPark ? "bg-brand text-white" : "bg-muted text-muted-foreground",
          )}
        >
          {canPark
            ? parking.fee === "조건부무료"
              ? "조건부 무료"
              : (parking.fee ?? "주차 가능")
            : "주차 불가"}
        </span>
      }
    >
      {details.length > 0 && (
        <dl className="divide-y divide-brand-cream/70 rounded-xl bg-brand-50 px-3">
          {details.map(([label, value]) => (
            <div key={label} className="flex gap-3 py-2">
              <dt className="w-16 shrink-0 text-brand/70">{label}</dt>
              <dd className="min-w-0 flex-1 text-brand-dark">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {notes.length > 0 && (
        <ul className={cn("space-y-1", details.length > 0 && "mt-2.5")}>
          {notes.map((line, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1.75 size-1.5 shrink-0 rounded-full bg-brand/40" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}

      {!canPark && details.length === 0 && notes.length === 0 && (
        <p>매장 전용 주차장이 없어요. 주변 공영주차장을 이용해 주세요.</p>
      )}
    </Section>
  );
}

/* ===== 공통 ===== */

/** 제목(아이콘 + 글자 + 뱃지)이 있는 흰 카드 */
function Section({
  icon: Icon,
  title,
  badge,
  children,
}: {
  icon: LucideIcon;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={cn(CARD, "px-4 py-3.5")}>
      <h3 className="fontzoa-nanum-barunpen-bold mb-2.5 flex items-center gap-2 text-[15px] text-brand-dark">
        <span className="grid size-7 place-items-center rounded-full bg-brand-100 text-brand">
          <Icon className="size-4" strokeWidth={2.2} />
        </span>
        {title}
        {badge && <span className="ml-auto">{badge}</span>}
      </h3>
      <div className="fontzoa-nanum-barunpen-regular text-[13px] leading-relaxed break-keep text-brand-dark/80">
        {children}
      </div>
    </section>
  );
}

function InfoLine({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-brand/60" />
      <dt className="w-8 shrink-0 text-brand/70">{label}</dt>
      <dd className="text-brand-dark">{children}</dd>
    </div>
  );
}
