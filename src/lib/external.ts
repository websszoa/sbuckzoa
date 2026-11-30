import { Device } from "@apps-in-toss/web-framework";

/**
 * 바깥 주소(지도 앱·메일 등)를 연다.
 * - 토스 앱 안: 토스 SDK(Device.openURL)로 기기의 브라우저·관련 앱에서 열기
 *   (웹뷰에서는 target="_blank"·mailto: 링크가 막히거나 아무 반응이 없을 수 있음)
 * - 일반 브라우저(개발 중 등): SDK를 쓸 수 없으면 새 창으로 열기
 */
export async function openExternal(url: string) {
  try {
    await Device.openURL(url);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
