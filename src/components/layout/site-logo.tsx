import { ChevronDown, House, Map } from "lucide-react";
import { cn } from "cn";
import { APP_NAME } from "@/lib/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MENU_CONTENT_CLASS,
  MENU_ITEM_CLASS,
  MENU_SEPARATOR_CLASS,
} from "@/components/layout/settings-menu";


/** 로고를 누르면 홈·보기 방식 메뉴가 열린다 */
export function SiteLogo({
  onHome,
  onMap,
  className,
}: {
  onHome: () => void;
  onMap?: () => void;
  className?: string;
}) {
  return (
    // modal={false}: 화면을 덮는 막 없이 열고 닫는다 (다시 눌러 닫을 때 깜빡임 방지)
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${APP_NAME} 메뉴 열기`}
        className={cn(
          "group flex cursor-pointer items-center gap-1 text-brand outline-none",
          className,
        )}
      >
        <span className="fontzoa-cafe24-proup text-xl leading-none tracking-tight sm:text-2xl">
          <span className="text-forest">스벅</span>
          <span className="text-bean">조아</span>
        </span>
        <ChevronDown className="size-4 transition-transform group-data-popup-open:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        sideOffset={14}
        alignOffset={-20}
        className={cn("mt-1 min-w-44", MENU_CONTENT_CLASS)}
      >
        <DropdownMenuItem onClick={onHome} className={MENU_ITEM_CLASS}>
          <House />
          홈으로 가기
        </DropdownMenuItem>
        <DropdownMenuSeparator className={MENU_SEPARATOR_CLASS} />
        <DropdownMenuItem onClick={onMap} className={MENU_ITEM_CLASS}>
          <Map />
          지도로 보기
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
