import {
  AwardIcon,
  CarFrontIcon,
  LaptopIcon,
  SparklesIcon,
  SquareParkingIcon,
  type LucideIcon,
} from "lucide-react";

export type StoreType =
  "free-parking" | "drive-thru" | "study" | "top-100" | "new";

export type StoreTypeOption = {
  value: StoreType;
  title: string;
  description: string;
  icon: LucideIcon;
};

/** 스타벅스 리스트 종류 (첫 팝업 + 하단 드롭다운에서 공통 사용) */
export const STORE_TYPES: StoreTypeOption[] = [
  {
    value: "free-parking",
    title: "주차무료 스타벅스",
    description: "무료 주차 가능한 매장만 모았어요!",
    icon: SquareParkingIcon,
  },
  {
    value: "drive-thru",
    title: "차에서 편하게 커피 한 잔",
    description: "내 주변 DT 매장을 찾아보세요!",
    icon: CarFrontIcon,
  },
  {
    value: "study",
    title: "노트북 하기 좋은 스타벅스",
    description: "공부와 작업에 집중하기 좋은 공간이예요!",
    icon: LaptopIcon,
  },
  {
    value: "top-100",
    title: "한 번쯤 가봐야 할 스타벅스",
    description: "특별한 매력의 103개 매장을 만나보세요!",
    icon: AwardIcon,
  },
  {
    value: "new",
    title: "새로 생긴 스타벅스",
    description: "두 달 이내에 문을 연 매장이에요!",
    icon: SparklesIcon,
  },
];

/** 아무것도 선택하지 않았을 때 보여줄 제목 */
export const DEFAULT_STORE_TITLE = "가까운 스타벅스";

export function getStoreType(value: StoreType | null) {
  return STORE_TYPES.find((option) => option.value === value) ?? null;
}
