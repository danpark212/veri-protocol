# VERI Protocol — Follow-up Tracker

나중에 해야 하는 것들. 까먹지 않게 여기에 정리.

---

## 🔴 Phase 1 중 해야 하는 것

### Formspree 연동
- **뭐:** Waitlist form이 현재 dummy (console.log만 함). Formspree 계정 만들어서 form ID 받아야 실제 이메일 수집 가능
- **언제:** 랜딩 배포 전
- **방법:** formspree.io → 무료 계정 → form 생성 → ID를 `waitlist/index.html`의 TODO 주석에 교체
- **Cowork에서 할 일:** Formspree ID 받으면 코드에 넣어달라고 요청

### 도메인 구매: veriprotocol.ai
- **뭐:** 확인 완료 — 가능 상태. 구매 필요
- **언제:** 랜딩 배포 전후
- **방법:** Namecheap/Porkbun 등에서 직접 구매

### 랜딩 배포 (Vercel)
- **뭐:** waitlist/index.html을 실제 URL로 배포
- **언제:** Formspree 연동 후
- **방법:** Claude Code에서 `npx vercel --prod` (waitlist 폴더에서)

---

## 🟡 Phase 2-3에서 해야 하는 것

### GitHub 레포 공개 + 랜딩에 링크 추가
- **뭐:** 현재 랜딩에서 GitHub 링크 의도적으로 제거함 (레포가 아직 없으므로)
- **언제:** Phase 3 (오픈소스 공개 시점)
- **방법:** GitHub repo 생성 후 → nav, footer에 링크 복원
- **참고:** 오픈소스 credibility가 developer trust에 중요. 레포 준비되면 바로 추가

### Social proof 실제 데이터로 교체
- **뭐:** v3에서 가짜 social proof (GC/CTO/CCO 아바타) 제거함
- **언제:** Waitlist 가입자 10명+ 이후
- **방법:** 실제 가입자 수 or 회사 로고 (허락 받고) 추가

### SEO 최적화
- **뭐:** 현재 랜딩은 static HTML. SEO meta tags 기본만 있음
- **언제:** Phase 3 (배포 안정화 후)
- **방법:** Claude Code에서 Next.js or Astro로 마이그레이션 → sitemap, structured data, OG tags 등

### X (Twitter) 계정 + 링크
- **뭐:** Footer에 X 링크 있지만 # (placeholder)
- **언제:** 계정 생성 후
- **방법:** @VERIprotocol 같은 핸들 확보 → 링크 교체

### Protocol Spec 문서 공개
- **뭐:** Footer에 Protocol Spec 링크 있지만 # (placeholder)
- **언제:** Phase 3 (spec v0.1 작성 후)
- **방법:** spec 문서 작성 → GitHub Pages or 별도 docs 사이트

---

## 🟢 Optional / Nice-to-have

### LinkedIn 영문 포스팅
- **뭐:** Waitlist 트래픽 + 글로벌 ICP 접점 확보
- **언제:** 랜딩 배포 직후
- **핵심:** "AI output에 SSL이 필요하다" narrative. 프로토콜/표준 각도.

### 유저 인터뷰 3명
- **뭐:** Phase 0에서 인터넷 기반으로 대체했지만, 실제 ICP 대화는 여전히 가치 있음
- **언제:** Waitlist 가입자 중 legal/finance 종사자 나오면
- **방법:** Waitlist 가입 시 "15분 통화 가능?" 옵션 추가 고려
