import { useRef, useState } from "react";
import { Check, ChevronUp, Coffee } from "lucide-react";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DEFAULT_STORE_TITLE,
  STORE_TYPES,
  getStoreType,
  type StoreType,
} from "@/lib/store-types";

/**
 * 하단 가운데: [아이콘] [현재 리스트 제목 ⌄] (sbuckzoa-app과 같은 디자인)
 * - 아이콘을 누르면 지금 리스트의 목록 창(왼쪽 / 모바일 아래)을 연다
 * - 제목을 누르면 위로 열리는 드롭다운에서 리스트를 고른다
 * - 메뉴 안 글자색은 !로 고정: 기본 메뉴의 포커스 글자색이 덮어쓰지 않게
 */
export function StoreTypeMenu({
  value,
  onChange,
  onOpenList,
  className,
}: {
  value: StoreType | null;
  /** null = 가까운 스타벅스 (전체) */
  onChange: (value: StoreType | null) => void;
  /** 왼쪽 아이콘을 눌렀을 때: 목록 창 열기 */
  onOpenList: () => void;
  className?: string;
}) {
  const current = getStoreType(value);
  /** 버튼 왼쪽 아이콘: 고른 리스트 아이콘 (선택 전에는 커피잔) */
  const CurrentIcon = current?.icon ?? Coffee;
  const [open, setOpen] = useState(false);
  /** 드롭다운을 아이콘까지 포함한 버튼 전체의 가운데에 맞추기 위한 기준 */
  const pillRef = useRef<HTMLDivElement>(null);

  return (
    // modal={false}: 열렸을 때 화면을 덮는 막을 만들지 않는다.
    // (막이 있으면 버튼을 다시 눌러 닫을 때 막 제거·색 전환이 겹쳐 깜빡여 보임)
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <div
        ref={pillRef}
        data-open={open || undefined}
        className={cn(
          "flex h-11 max-w-full items-center rounded-full border-2 border-brand bg-white pl-1 text-brand transition-colors sm:h-12",
          "data-open:border-brand-dark data-open:bg-brand-dark data-open:text-white",
          className,
        )}
      >
        {/* 왼쪽 아이콘: 누르면 목록 창 (상단 메시지창과 같은 연한 초록 원) */}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onOpenList();
          }}
          aria-label={`${current?.title ?? DEFAULT_STORE_TITLE} 목록 보기`}
          title="목록 보기"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-100 text-brand transition-colors outline-none hover:bg-brand-cream focus-visible:ring-3 focus-visible:ring-brand/40 sm:size-9"
        >
          <CurrentIcon className="size-4" strokeWidth={2.2} />
        </button>

        {/* 제목 + 화살표: 누르면 드롭다운 */}
        <DropdownMenuTrigger className="group flex h-full min-w-0 cursor-pointer items-center gap-1.5 rounded-r-full pr-2.5 pl-1.5 outline-none focus-visible:underline min-[380px]:gap-2 min-[380px]:pr-3 min-[380px]:pl-2">
          <span className="fontzoa-nanum-barunpen-bold truncate text-[13px] sm:text-sm">
            {current?.title ?? DEFAULT_STORE_TITLE}
          </span>
          <ChevronUp
            className="size-4 shrink-0 rotate-180 transition-transform duration-200 group-data-popup-open:rotate-0"
            strokeWidth={2.5}
          />
        </DropdownMenuTrigger>
      </div>

      <DropdownMenuContent
        anchor={pillRef}
        side="top"
        align="center"
        sideOffset={10}
        className="w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-brand bg-white p-1.5 shadow-none ring-0 data-open:zoom-in-100! data-closed:zoom-out-100!"
      >
        {/* 맨 위: 가까운 스타벅스 (아무 조건 없이 전체 매장) */}
        {[
          {
            value: null,
            title: DEFAULT_STORE_TITLE,
            description: "내 주변 스타벅스를 모두 보여드려요!",
            icon: Coffee,
          },
          ...STORE_TYPES,
        ].map(({ value: optionValue, title, description, icon: Icon }) => {
          const isSelected = optionValue === value;
          return (
            <DropdownMenuItem
              key={optionValue ?? "nearby"}
              onClick={() => onChange(optionValue)}
              className={cn(
                "cursor-pointer gap-3 rounded-xl px-2.5 py-2.5 focus:bg-brand-100 data-highlighted:bg-brand-100",
                isSelected && "bg-brand-50",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-brand text-white!"
                    : "bg-brand-cream/40 text-brand!",
                )}
              >
                <Icon className="size-4.5 text-current!" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="fontzoa-nanum-barunpen-bold block truncate text-sm text-brand-dark!">
                  {title}
                </span>
                <span className="fontzoa-nanum-barunpen-regular mt-0.5 block truncate text-xs text-muted-foreground!">
                  {description}
                </span>
              </span>
              {isSelected && (
                <Check className="size-4 text-brand!" strokeWidth={2.5} />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
