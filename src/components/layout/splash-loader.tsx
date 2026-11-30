import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "cn";
import { APP_NAME } from "@/lib/constants";

/** 최소 표시 시간 (폰트·이미지 불러올 시간) */
const MIN_SHOW_MS = 1000;
/** 최대 대기 시간 (네트워크가 느려도 이 시간이 지나면 닫는다) */
const MAX_WAIT_MS = 5000;
/** 사라지는 애니메이션 시간 */
const FADE_MS = 400;

/**
 * 첫 접속 로딩 화면
 * - 폰트가 바뀌는 깜빡임을 가린다.
 * - 최소 1초 + 웹폰트(document.fonts) + 이미지(window load)가 모두 끝나면 사라진다.
 * - 앱 최상단에 한 번만 두어서 화면을 이동할 때는 다시 나오지 않는다.
 */
export function SplashLoader() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    const pageLoaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) =>
            window.addEventListener("load", () => resolve(), { once: true }),
          );

    Promise.race([
      Promise.all([wait(MIN_SHOW_MS), document.fonts?.ready, pageLoaded]),
      wait(MAX_WAIT_MS),
    ]).then(async () => {
      if (cancelled) return;
      setPhase("fade");
      await wait(FADE_MS);
      if (!cancelled) setPhase("done");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="페이지를 불러오는 중"
      className={cn(
        "fixed inset-0 z-100 flex flex-col items-center justify-center gap-4 bg-forest text-cream transition-opacity ease-out",
        phase === "fade" && "pointer-events-none opacity-0",
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <Loader2
        aria-hidden="true"
        className="size-10 animate-spin text-sprout motion-reduce:animate-[spin_3s_linear_infinite]"
        strokeWidth={2.5}
      />
      <p className="fontzoa-cafe24-proup text-2xl leading-none tracking-tight">
        <span className="text-sprout">스벅</span>
        <span className="text-cream">조아</span>
        <span className="sr-only"> {APP_NAME} 불러오는 중</span>
      </p>
    </div>
  );
}
