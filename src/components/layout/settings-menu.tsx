import { useState } from "react";
import { Info, MessageCircleQuestion, Settings } from "lucide-react";
import { cn } from "cn";
import { DialogAbout } from "@/components/dialog/dialog-about";
import { DialogContact } from "@/components/dialog/dialog-contact";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** 지도 위 동그란 버튼 공통 스타일 (왼쪽 상단 로고와 같은 모양) */
// - 마우스 오버: 배경만 연한 초록 / 메뉴 열림: 진한 초록 배경 + 흰 글자 (sbuckzoa-app과 같은 색)
export const FLOATING_BUTTON_CLASS =
  "grid size-11 cursor-pointer place-items-center rounded-full border-2 border-brand bg-white text-brand transition-colors outline-none hover:bg-brand-100 focus-visible:ring-3 focus-visible:ring-brand/40 active:scale-95 data-popup-open:border-brand-dark data-popup-open:bg-brand-dark data-popup-open:text-white sm:size-12";

/** 드롭다운 메뉴 공통 스타일 (sbuckzoa-app과 같은 색) */
export const MENU_CONTENT_CLASS =
  "w-auto min-w-40 rounded-xl border-2 border-brand bg-white p-1.5 text-brand-dark ring-0";
export const MENU_ITEM_CLASS =
  "fontzoa-nanum-barunpen-bold cursor-pointer gap-2.5 px-3 py-2 text-brand-dark transition-all focus:bg-brand-100 focus:text-brand-dark data-highlighted:bg-brand-100 [&_svg]:text-brand!";
export const MENU_SEPARATOR_CLASS = "bg-brand/20";

/** 설정 버튼 + 소개/문의하기 메뉴 (sbuckzoa-app과 같은 구성) */
export function SettingsMenu({ className }: { className?: string }) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      {/* modal={false}: 메뉴에서 팝업을 열 때 포커스·클릭 잠금이 꼬이지 않게 */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label="설정"
          title="설정"
          className={cn("group", FLOATING_BUTTON_CLASS, className)}
        >
          <Settings className="size-5 transition-transform duration-300 group-data-popup-open:rotate-90" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="top"
          align="start"
          sideOffset={8}
          className={MENU_CONTENT_CLASS}
        >
          <DropdownMenuItem onClick={() => setAboutOpen(true)} className={MENU_ITEM_CLASS}>
            <Info />
            소개
          </DropdownMenuItem>
          <DropdownMenuSeparator className={MENU_SEPARATOR_CLASS} />
          <DropdownMenuItem onClick={() => setContactOpen(true)} className={MENU_ITEM_CLASS}>
            <MessageCircleQuestion />
            문의하기
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DialogAbout open={aboutOpen} onOpenChange={setAboutOpen} />
      <DialogContact open={contactOpen} onOpenChange={setContactOpen} />
    </>
  );
}
