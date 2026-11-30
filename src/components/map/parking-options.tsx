import { Check } from "lucide-react";
import { cn } from "cn";
import {
  PARKING_FEES,
  PARKING_MIN_SPACES,
  type ParkingFee,
  type ParkingMinSpaces,
} from "@/lib/store-filters";

const chipClass = (selected: boolean) =>
  cn(
    "flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 transition-colors",
    selected
      ? "bg-brand text-white"
      : "bg-brand-100 text-brand hover:bg-brand-cream",
  );

/** 주차무료 스타벅스: 주차 요금 + 최소 주차 대수 고르기 (sbuckzoa-app과 같은 디자인) */
export function ParkingOptions({
  fee,
  minSpaces,
  dtOnly,
  onFeeChange,
  onMinSpacesChange,
  onDtOnlyChange,
  className,
}: {
  fee: ParkingFee;
  minSpaces: ParkingMinSpaces;
  /** "DT점": 켜면 드라이브스루 매장만 (요금과 따로 켜고 끄는 버튼) */
  dtOnly: boolean;
  onFeeChange: (fee: ParkingFee) => void;
  onMinSpacesChange: (spaces: ParkingMinSpaces) => void;
  onDtOnlyChange: (dtOnly: boolean) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "fontzoa-nanum-barunpen-bold flex flex-col gap-1.5 rounded-2xl border-2 border-brand bg-white p-2 text-[11px] text-brand shadow-sm",
        className,
      )}
    >
      <div role="group" aria-label="주차 요금 선택" className="flex gap-1">
        {PARKING_FEES.map((option) => {
          const selected = fee === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onFeeChange(option)}
              className={chipClass(selected)}
            >
              {selected && <Check className="size-3" strokeWidth={3} />}
              {option}
            </button>
          );
        })}
        {/* 요금과 구분되는 켜고 끄는 버튼 */}
        <span
          aria-hidden="true"
          className="mx-0.5 w-px self-stretch bg-brand/20"
        />
        <button
          type="button"
          aria-pressed={dtOnly}
          onClick={() => onDtOnlyChange(!dtOnly)}
          className={chipClass(dtOnly)}
        >
          {dtOnly && <Check className="size-3" strokeWidth={3} />}
          DT점
        </button>
      </div>
      <div role="group" aria-label="최소 주차 대수 선택" className="flex gap-1">
        {PARKING_MIN_SPACES.map((option) => {
          const selected = minSpaces === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onMinSpacesChange(option)}
              className={chipClass(selected)}
            >
              {selected && <Check className="size-3" strokeWidth={3} />}
              {option}대
            </button>
          );
        })}
      </div>
    </div>
  );
}
