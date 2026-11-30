import { useEffect, useState } from "react";
import { CheckIcon, MailIcon, Shell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ADMIN_EMAIL } from "@/lib/constants";
import { openExternal } from "@/lib/external";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DialogHero,
  dialogContentClassName,
  dialogOverlayClassName,
} from "@/components/dialog/dialog-hero";

// 문의 받을 이메일
const CONTACT_EMAIL = ADMIN_EMAIL;
const MAIL_TO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[스벅조아] 문의드립니다")}`;

type DialogContactProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** 문의하기 팝업 (내 위치 안내 팝업과 같은 디자인): 메일 보내기 */
export function DialogContact({ open, onOpenChange }: DialogContactProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  // 복사 결과 문구는 2초 뒤 원래 이메일 주소로
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  // 이메일 주소 클릭 → 클립보드에 복사
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName={dialogOverlayClassName}
        className={dialogContentClassName}
      >
        {/* ===== 상단 그린 헤더 + 물결 ===== */}
        <DialogHero
          title="무엇이든 물어보세요!"
          description="아래 메일로 편하게 보내 주세요!"
        />

        {/* ===== 문의 영역 ===== */}
        <div className="flex flex-col gap-4 px-4 pt-3 pb-4 min-[400px]:px-5 min-[400px]:pb-5">
          <div className="flex flex-col gap-2.5 rounded-2xl bg-brand-cream/30 px-4 py-4 text-sm leading-relaxed break-keep text-brand-dark fontzoa-nanum-barunpen-regular">
            <p className="text-brand">
              스벅조아는 혼자 만들고 운영하다 보니 가끔 틀린 정보가 있을 수도
              있어요. 사실... 제가 모든 스타벅스를 다 가볼 수는 없거든요. 😅
            </p>

            <p>
              열심히 정보를 확인하고 있지만, 매장 운영시간이나 주차 정보가
              바뀌는 경우도 있더라고요.
            </p>

            <p>
              혹시 잘못된 정보를 발견하셨다면 살짝 알려주세요. 모른 척하지 않고
              최대한 빠르게 수정해 볼게요! 🛠️
            </p>

            <p>
              불편한 점이나 추가했으면 하는 기능도 언제든 환영합니다. 좋은
              아이디어라면 제 능력이 허락하는 선에서 열심히 만들어 볼게요. 😂
            </p>

            <p>
              여러분의 작은 제보가 스벅조아를 더 좋은 서비스로 만들어 줍니다.
              ☕❤️
            </p>
          </div>

          {/* 문의 메일 주소 (누르면 이메일 복사) */}
          <button
            type="button"
            onClick={copyEmail}
            aria-label={`이메일 주소 복사: ${CONTACT_EMAIL}`}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-brand bg-white px-4 py-2.5 text-[15px] text-brand-dark transition-colors fontzoa-nanum-barunpen-regular hover:bg-brand-100"
          >
            {copyState === "copied" ? (
              <>
                <CheckIcon className="size-4.5 text-brand" strokeWidth={2} />
                이메일이 복사되었습니다.
              </>
            ) : copyState === "failed" ? (
              <span className="text-sm text-destructive">
                복사하지 못했어요. {CONTACT_EMAIL}
              </span>
            ) : (
              <>
                <MailIcon className="size-4.5 text-brand" strokeWidth={1.8} />
                {CONTACT_EMAIL}
              </>
            )}
          </button>
          <span aria-live="polite" className="sr-only">
            {copyState === "copied" ? "이메일이 복사되었습니다." : ""}
          </span>

          {/* -mt-2: 이메일 박스와의 간격 16px → 8px */}
          <div className="-mt-2 flex flex-col gap-1">
            <Button
              // 토스 앱 웹뷰에서는 mailto: 링크가 안 열릴 수 있어 SDK로 연다
              onClick={() => void openExternal(MAIL_TO)}
              size="lg"
              className="h-12 w-full rounded-xl bg-brand text-base text-white fontzoa-nanum-barunpen-regular hover:bg-brand-dark"
            >
              <Shell className="size-5" strokeWidth={1.8} />
              메일 보내기
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
