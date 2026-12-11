// 우리가 운영하는 서비스. 노트 카드 사이에 { type: "promo", id: "mealwiki" } 로 끼워 넣거나,
// 노트 끝의 "다른 서비스" 묶음에 자동으로 붙습니다(노트에서 이미 쓴 것은 빠짐).
// 링크에는 utm_source=note&utm_campaign=<노트 slug> 가 자동으로 붙어 GA4에서 유입을 볼 수 있습니다.
export const promos = {
  mealwiki: {
    name: "밀위키",
    url: "https://mealwiki.wingcraft.co/",
    tag: "장보기",
    title: "같은 공장에서 만든\n더 싼 대체품 찾기",
    body: "유명 브랜드 식품과 같은 제조사가 만든 대체품을 식약처 공공데이터로 찾아 모았어요. 장보기 전에 한 번 검색해 보세요.",
    cta: "밀위키에서 찾아보기",
    accent: "#ff7a45",
  },
  tripwiki: {
    name: "트립위키",
    url: "https://tripwiki.wingcraft.co/",
    tag: "여행",
    title: "여행지 날씨·환율·경보를\n한 화면에",
    body: "전 세계 주요 여행지의 7일 예보, 대기질, 환율, 여행 경보, 현지 공휴일을 매일 아침 모아 브리핑해요.",
    cta: "트립위키 열기",
    accent: "#2f9bff",
  },
  localseat: {
    name: "LocalsEat",
    url: "https://localseat.wingcraft.co/",
    tag: "치앙마이",
    title: "치앙마이에서 현지인이\n진짜 가는 식당",
    body: "내 숙소와 현재 위치를 기준으로 가까운 로컬 식당을 골라 줘요. 치앙마이 여행 전에 저장해 두세요.",
    cta: "LocalsEat 보기",
    accent: "#16a37b",
  },
};

export const promoOrder = ["mealwiki", "tripwiki", "localseat"];
