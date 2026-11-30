import { useEffect, useState } from "react";
import { CalendarDays, Map } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_SLOGAN } from "@/lib/constants";
import { fetchStores } from "@/lib/stores";

// 화면에는 최대 160px로 보여서 320px로 줄인 사본을 쓴다 (원본 1.3MB → 약 90KB)
import bean from "@/assets/icons/kong-sm.png";
import cup from "@/assets/icons/coffee-sm.png";

/** 메인(인트로) 화면 */
export function PageIntro({ onStartMap }: { onStartMap: () => void }) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-forest text-cream">
      <PageIntroBackground />

      <section className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-center justify-center px-5 pt-[max(5rem,env(safe-area-inset-top))] pb-[max(5rem,env(safe-area-inset-bottom))] text-center">
        <p className="fontzoa-nanum-barunpen-bold flex items-center gap-2.5 text-xs tracking-[0.2em] text-mint uppercase">
          <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
          Starbucks store guide
          <span className="h-px w-6 bg-mint/50" aria-hidden="true" />
        </p>

        <h1 className="fontzoa-cafe24-proup mt-6 text-[clamp(3.5rem,18vw,8.25rem)] leading-[0.84] -tracking-widest text-cream [text-shadow:5px_5px_0_var(--color-forest-dark)] sm:mt-8">
          <span className="sr-only">{`${APP_NAME} | ${APP_SLOGAN}`}</span>
          <span aria-hidden="true">
            <span className="text-sprout">스벅</span>
            <span>조아</span>
          </span>
        </h1>

        <p className="fontzoa-nanum-barunpen-regular mt-5 text-sm leading-5.5 break-keep text-mint sm:mt-7 sm:text-base sm:leading-6.5">
          주차, 드라이브스루, 리저브 매장까지
          <span className="block">전국 스타벅스를 한눈에 찾아보세요!</span>
        </p>

        <div className="mt-8 grid w-full max-w-xs grid-cols-1 gap-3 sm:mt-10">
          <Button
            variant="forest"
            size="lg"
            onClick={onStartMap}
            className="fontzoa-nanum-barunpen-bold h-11 text-sm sm:h-12 sm:text-base"
          >
            <Map className="size-4 sm:size-5" />
            지도로 보기
          </Button>
        </div>

        <TodayStoreCount />
      </section>
    </div>
  );
}

/** "2026년 11월 30일" */
const formatToday = () => {
  const now = new Date();
  return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
};

/**
 * 지도 버튼 아래: 오늘 날짜 + 현재 스타벅스 매장 수
 * - 매장 데이터는 여기서 미리 받아 두면 지도 화면에서 다시 받지 않는다 (fetchStores가 한 번만 받음)
 */
function TodayStoreCount() {
  const [count, setCount] = useState<number | null>(null);
  const [today] = useState(formatToday);

  useEffect(() => {
    let cancelled = false;
    fetchStores()
      .then((stores) => {
        if (!cancelled) setCount(stores.length);
      })
      .catch(() => {
        // 실패하면 개수 문구만 숨긴다 (지도 화면에서 다시 시도)
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-5 flex flex-col items-center gap-1.5 sm:mt-6">
      <p className="fontzoa-nanum-barunpen-regular flex items-center gap-1.5 text-xs text-mint/80 sm:text-sm">
        <CalendarDays aria-hidden="true" className="size-3.5 sm:size-4" />
        {today}
      </p>
      <p
        aria-live="polite"
        className="fontzoa-nanum-barunpen-bold text-sm text-mint sm:text-base"
      >
        {count === null ? (
          "매장 수를 세고 있어요…"
        ) : (
          <>
            현재 <span className="text-sprout">{count.toLocaleString()}개</span>
            의 스타벅스가 있습니다.
          </>
        )}
      </p>
    </div>
  );
}

/** 배경 장식 (모두 장식용이라 스크린리더에서 숨김) */
function PageIntroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      {/* 빛 번짐 */}
      <div className="absolute -top-32 -left-32 size-112 rounded-full bg-sprout/25 blur-3xl sm:size-160" />
      <div className="absolute -right-32 -bottom-40 size-104 rounded-full bg-forest-dark/50 blur-3xl sm:size-152" />

      {/* 중앙 햇살 (천천히 회전, 동작 줄이기 설정 시 정지) */}
      <div className="absolute top-1/2 left-1/2 size-[72vmax] -translate-x-1/2 -translate-y-1/2 mask-[radial-gradient(circle_closest-side,black,transparent)]">
        <div className="size-full animate-[spin_120s_linear_infinite] bg-[repeating-conic-gradient(from_0deg,color-mix(in_oklab,var(--color-sprout)_16%,transparent)_0deg_6deg,transparent_6deg_15deg)] motion-reduce:animate-none" />
      </div>

      {/* 도트 패턴 (가장자리로 갈수록 진해짐) */}
      <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--color-forest-dark)_45%,transparent)_1.2px,transparent_1.2px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_at_center,transparent_35%,black_90%)]" />

      {/* 커피콩 */}
      <BgIcon
        src={bean}
        className="top-[8%] left-[5%] w-12 -rotate-12 sm:top-[12%] sm:left-[10%] sm:w-18"
      />
      <BgIcon
        src={bean}
        className="top-[5%] right-[8%] w-10 rotate-45 opacity-70 sm:top-[9%] sm:right-[15%] sm:w-14"
      />
      <BgIcon
        src={bean}
        className="top-[42%] left-[3%] hidden w-14 rotate-75 opacity-80 sm:block"
      />
      <BgIcon
        src={bean}
        className="top-[38%] right-[4%] hidden w-16 -rotate-30 sm:block"
      />
      <BgIcon
        src={bean}
        className="bottom-[16%] left-[7%] w-11 rotate-20 opacity-80 sm:bottom-[22%] sm:left-[17%] sm:w-15"
      />
      <BgIcon
        src={bean}
        className="right-[6%] bottom-[11%] w-13 -rotate-20 sm:right-[14%] sm:bottom-[19%] sm:w-16"
      />

      {/* 커피잔 */}
      <BgIcon
        src={cup}
        className="bottom-[6%] left-[5%] hidden w-40 -rotate-22 sm:block"
      />
      <BgIcon
        src={cup}
        className="top-[16%] right-[2%] hidden w-32 rotate-6 lg:block"
      />
    </div>
  );
}

function BgIcon({ src, className }: { src: string; className?: string }) {
  return (
    <img
      src={src}
      alt=""
      width={160}
      height={160}
      className={cn(
        "absolute h-auto drop-shadow-[0_6px_8px_rgba(8,44,28,0.35)]",
        className,
      )}
    />
  );
}
