import { StarIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";

/** 헤더 배경에 흩뿌려진 별 장식 (팝업용 기본 위치) */
const STARS = [
  { className: "top-6 left-[14%] size-2.5" },
  { className: "top-5 right-[22%] size-2" },
  { className: "top-[42%] left-[8%] size-4" },
  { className: "top-[38%] right-[10%] size-2" },
  { className: "top-[62%] left-[38%] size-2" },
  { className: "top-[58%] right-[18%] size-4" },
];

/**
 * 초록 헤더 배경에 흩뿌리는 골드 별 장식 (팝업·매장 상세 시트 공통)
 * - positions: 별마다 위치·크기 클래스 (기본값은 팝업 헤더 배치)
 */
export function HeroStars({
  positions = STARS.map((s) => s.className),
  className,
}: {
  positions?: string[];
  className?: string;
}) {
  return (
    <>
      {positions.map((position, i) => (
        <StarIcon
          key={i}
          aria-hidden
          className={cn(
            "pointer-events-none absolute fill-brand-gold text-brand-gold",
            position,
            className,
          )}
        />
      ))}
    </>
  );
}

type DialogHeroProps = {
  title: ReactNode;
  description: ReactNode;
};

/** 팝업 공통 상단 헤더: 그린 배경 + 별 + 닫기 버튼 + 물결 */
export function DialogHero({ title, description }: DialogHeroProps) {
  return (
    <div className="relative bg-brand px-6 pt-10 pb-18 text-center text-white">
      <HeroStars />

      <DialogClose className="absolute top-4 right-4 rounded-full p-1 text-white/60 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none">
        <XIcon className="size-6" strokeWidth={2.5} />
        <span className="sr-only">닫기</span>
      </DialogClose>

      <DialogTitle className="relative text-[26px] leading-tight min-[400px]:text-[30px] tracking-wide fontzoa-nanum-barunpen-bold">
        {title}
      </DialogTitle>
      <DialogDescription className="relative mt-1 text-sm text-white fontzoa-nanum-barunpen-regular ">
        {description}
      </DialogDescription>

      {/* 물결 (뒤: 라이트 그린 → 크림 → 앞: 화이트) */}
      <svg
        aria-hidden
        viewBox="0 0 400 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-1 h-19 w-full overflow-visible"
      >
        <path
          d="M0 40 C 110 90, 230 -10, 400 30 L 400 90 L 0 90 Z"
          className="fill-brand-light"
        />
        <path
          d="M0 55 C 120 100, 240 5, 400 45 L 400 90 L 0 90 Z"
          className="fill-brand-cream"
        />
        <path
          d="M0 68 C 130 108, 250 20, 400 60 L 400 96 L 0 96 Z"
          className="fill-background"
        />
      </svg>
    </div>
  );
}

/** 팝업 공통 DialogContent 스타일 */
export const dialogContentClassName =
  "max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] gap-0 overflow-x-hidden overflow-y-auto rounded-3xl border-0 bg-background p-0 shadow-2xl ring-0 sm:max-w-[400px]";

export const dialogOverlayClassName = "bg-black/30 backdrop-blur-sm";
