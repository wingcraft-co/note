// note.wingcraft.co/muse
// 초대코드는 아래 INVITE_CODE 한 곳만 바꾸면 됩니다. 비워 두면 "코드 준비 중"으로 보입니다.
const INVITE_CODE = "3QMKJI";

export default {
  slug: "muse",
  title: "Muse 초대코드 10억 토큰 받는 법 — 한국 출시, 가입부터 코드 입력까지",
  description:
    "12월 10일 한국에 정식 출시된 Meta의 AI 앱 Muse. 초대코드를 가입 후 48시간 안에 넣으면 나와 코드 주인이 각각 10억 토큰을 받아요. 가입하는 곳, 코드 넣는 메뉴, 안 될 때 확인할 것까지 카드로 정리했어요.",
  updated: "2026-12-12",
  theme: { bg: "#140f2e", fg: "#f4f1ff", accent: "#c6ff3d", soft: "#2a2160" },
  keywords: ["Muse 초대코드", "뮤즈 초대코드", "메타 뮤즈", "Muse 한국 출시", "Muse invite code", "Muse 10억 토큰", "Meta Muse", "Muse 가입"],
  cards: [
    {
      type: "cover",
      kicker: "Muse 한국 출시 · 초대 이벤트",
      title: "가입하고 48시간 안에\n코드 넣으면\n10억 토큰",
      lead: "코드를 넣은 나도, 코드 주인도 각각 10억 토큰을 받아요.",
      cta: "초대코드 바로 복사하기 ↓",
    },
    {
      type: "code",
      title: "내 초대코드",
      code: INVITE_CODE,
      note: "코드마다 쓸 수 있는 횟수가 정해져 있어요. 안 들어가면 이미 다 찬 거예요.",
      disclosure: "이 코드는 페이지 운영자 본인의 코드라, 쓰시면 운영자도 토큰을 받아요.",
    },
    {
      type: "list",
      kicker: "한국도 돼요",
      title: "12월 10일 한국 정식 출시",
      items: [
        "Meta가 2026년 12월 10일 Muse를 한국에 정식 출시했어요.",
        "한국 계정으로 App Store·Google Play·muse.ai에서 바로 가입할 수 있어요.",
        "가입했다면 지금부터 48시간이 카운트다운이에요. 오늘 코드를 넣어 두세요.",
      ],
      links: [{ label: "Meta 공식 발표 보기", href: "https://about.fb.com/ko/news/2026/12/meta-muse-launch-in-korea/", event: "meta_newsroom" }],
    },
    {
      type: "steps",
      kicker: "STEP 1",
      title: "Muse 가입하기",
      steps: [
        { title: "웹", body: "muse.ai/join 에서 바로 가입" },
        { title: "아이폰", body: "App Store에서 ‘Muse’ 검색 — 개발자가 Meta인지 확인" },
        { title: "안드로이드", body: "Google Play에서 ‘Muse’ 검색 — 개발자가 Meta인지 확인" },
      ],
      links: [{ label: "Muse 가입하기", href: "https://muse.ai/join", event: "muse_signup" }],
      foot: "비슷한 이름의 다른 앱이 많아요. 개발자 이름을 꼭 확인하세요.",
    },
    {
      type: "steps",
      kicker: "STEP 2",
      title: "초대코드 넣는 곳",
      steps: [
        { title: "설정 열기", body: "앱·웹 모두 설정(Settings)으로 들어가요. 초대 메시지에도 ‘설정에서 코드 입력’이라고 나와 있어요." },
        { title: "일반 → 초대코드 입력", body: "General → Redeem invite code. 버전에 따라 ‘Have an invite code’로 보이거나 설정 바로 아래에 있어요." },
        { title: "붙여넣고 확인", body: "확인을 누른 뒤 토큰 잔액이 늘었는지 꼭 확인하세요." },
      ],
      foot: "⏱ 가입한 순간부터 48시간 안에만 메뉴가 보여요. 지나면 다시 넣을 방법이 없어요.",
    },
    { type: "promo", id: "mealwiki" },
    {
      type: "list",
      kicker: "안 될 때",
      title: "코드가 안 들어가요",
      items: [
        "가입한 지 48시간이 지났는지 확인 — 지나면 메뉴가 사라져요.",
        "숫자 0과 알파벳 O, 숫자 1과 알파벳 I를 헷갈리지 않았는지 확인 — 복사 버튼을 쓰면 안전해요.",
        "코드 사용 횟수가 다 찼을 수 있어요 — 이때는 다른 코드를 써야 해요.",
      ],
    },
    {
      type: "list",
      kicker: "나도 받기",
      title: "내 코드로 친구 초대",
      items: [
        "메인 채팅 화면 오른쪽 위 ‘Invite’ 버튼에서 내 코드를 볼 수 있어요.",
        "친구가 가입 48시간 안에 내 코드를 넣으면 친구와 나 모두 10억 토큰.",
        "초대 보상은 사람 수 제한(알려진 바로는 20명)이 있어요.",
      ],
    },
    {
      type: "faq",
      title: "자주 묻는 것",
      items: [
        { q: "Muse가 뭐예요?", a: "Meta가 만든 AI 에이전트 앱이에요. 질문하고 일을 맡기는 데 토큰을 써요." },
        { q: "10억 토큰은 언제까지 써요?", a: "프로모션 토큰이에요. 만료 조건은 바뀔 수 있으니 앱 안의 잔액 안내를 확인하세요." },
        { q: "코드는 돈이 드나요?", a: "아니요. 코드 입력 자체는 무료예요. Muse는 무료 요금제로도 쓸 수 있어요." },
      ],
    },
  ],
  sources: [
    "Meta 한국 뉴스룸 발표(2026-12-10), Muse 앱 화면, 공개된 이용 가이드를 바탕으로 2026-12-12에 정리했어요.",
    "Meta의 공식 안내와 다를 수 있어요. 메뉴 이름·보상은 앱 안의 안내가 최종이에요.",
    "이 페이지는 Meta와 관련이 없는 개인 운영 페이지예요.",
  ],
};
