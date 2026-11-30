import { useEffect, useState } from "react";
import { PageIntro } from "@/components/page/page-intro";
import { PageMap } from "@/components/page/page-map";

type View = "intro" | "map";

function App() {
  const [view, setView] = useState<View>("intro");

  // 뒤로 가기(토스 상단 뒤로 버튼·안드로이드 뒤로 버튼): 지도 → 메인
  // 지도로 들어갈 때 방문 기록을 하나 남겨 두지 않으면 뒤로 가기에 앱이 바로 닫힌다
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      setView((event.state as { view?: View } | null)?.view ?? "intro");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openMap = () => {
    window.history.pushState({ view: "map" }, "");
    setView("map");
  };

  // 로고 메뉴 "홈으로 가기": 남겨 둔 기록을 되돌려 뒤로 가기와 같게 만든다
  const goHome = () => {
    if ((window.history.state as { view?: View } | null)?.view === "map") {
      window.history.back();
    } else {
      setView("intro");
    }
  };

  if (view === "intro") return <PageIntro onStartMap={openMap} />;
  return <PageMap onHome={goHome} />;
}

export default App;
