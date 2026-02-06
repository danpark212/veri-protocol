# AI Trust Protocol

## Vision
AI output의 SSL/TLS. 검증/인증 프로토콜. AI가 생성 → Trust Protocol이 검증 → TrustCertificate 발급.

## Strategic Pivot (2026-02-06 확정)
- **Product-first, Protocol Later**: 프로토콜 표방하되, 실행은 "Legal AI Verification Tool"로 시작
- **Beachhead: Legal**: AmLaw 200 로펌, in-house legal team이 1차 타겟
- **Use Case**: AI-generated contract review / NDA triage의 검증 → Trust Certificate
- **ICP**: General Counsel, Innovation Partner, Legal Ops who already use Harvey/CoCounsel
- **Transport-agnostic**: Engine은 MCP-independent. MCP는 첫 번째 connector. REST API/SDK도 제공
- **Messaging**: "AI-assisted evidence generation for human decision-makers" (AI가 AI를 검증이 아님)
- **Expansion path**: Legal → Enterprise Legal → Enterprise 전체 → Multi-domain

## Tech Stack
- Runtime: Node.js (TypeScript)
- MCP SDK: @modelcontextprotocol/sdk
- Testing: Vitest
- Package Manager: npm
- Rule Format: YAML (hot-reloadable)

## Directory Structure
```
src/
  server.ts          — MCP server entry point
  engine/            — 검증 엔진 (hallucination, consistency, completeness)
  rules/             — YAML 규칙 정의
  types/             — TrustCertificate 스키마 & 타입
tests/               — 테스트 파일
docs/BRIEF.md        — 풀 기획서 (깊은 맥락 필요 시 참조)
```

## MCP Tools
- `verify_output(content, context, rules?)` → TrustCertificate
- `get_verification_rules(domain?)` → 규칙 목록
- `add_custom_rule(rule_definition)` → 커스텀 규칙 추가

## TrustCertificate Schema
```
{ score: 0-100, grade: A+/A/B/C/F, issues: [], checks_passed: [], checks_failed: [], metadata: {} }
```

## 검증 엔진 레이어
- **Layer 1 (MVP)**: Hallucination detection, Internal consistency, Completeness, Source attribution
- **Layer 1.5 (Legal Domain)**: Legal terminology accuracy, clause completeness, jurisdiction check — Phase 1에서 바로 착수
- **Layer 2**: Logical coherence, Tone consistency, Format compliance, Ambiguity detection
- **Layer 3**: Domain modules (Finance, Medical 등) — 플러그인 시스템

## Development Rules
- TDD 강제: 테스트 먼저 → FAIL 확인 → 구현 → PASS 확인
- 모든 tool은 structured TrustCertificate 반환
- 검증 체크는 각각 독립 모듈로, 개별 테스트 가능해야 함
- YAML rules는 hot-reloadable
- 파일 200-400줄, 함수 50줄 이하
- console.log 금지

## Demand Validation (완료)
- 수요 검증 완료 (docs/DEMAND-VALIDATION.md 참조). GO SIGNAL.
- 5개 섹터(법률/금융/의료/엔터프라이즈/학계)가 독립적으로 같은 gap 지적: "검증 증명 표준 = 0"
- EU AI Act 2026.08.02 deadline (6개월). 위반 시 €35M or 매출 7%
- 시장: Enterprise AI Compliance $3.4B(2026), CAGR 35-39%
- GitHub: Guardrails/Inspect/TrustLLM 유저들이 attestation/certification 요청 중

## Competitive Positioning
- 12+ 플레이어 분석 완료 (docs/COMPETITIVE-ANALYSIS.md 참조)
- 핵심 차별점: 모두 "제품", 아무도 "프로토콜/표준" 안 함 → 우리가 유일
- 가장 가까운 경쟁자: Guardrails AI = "방화벽"(차단), 우리 = "SSL 인증서"(인증)
- Patronus($40M), Galileo($68M), Arize/LangSmith($150M+) = 보완 관계, 직접 경쟁 아님
- GTM: Vision은 Protocol, 판매는 Product ("mcp install로 Trust Certificate 발급")

## Strategic Challenge Answers (2026-02-06)
### "AI가 AI를 검증" 모순에 대해
- VERI는 "AI가 맞다"를 보증하는 게 아님. "검증 프로세스가 실행됐고 결과는 이것이다"라는 증거 생성
- EU AI Act Article 14 = "human oversight가 가능한 구조" 요구. 매건 사람 확인 X. VERI가 이슈 surface → 사람이 판단 = 충족
- 회계 감사도 소프트웨어 사용. 핵심은 독립성(생성자≠검증자) + 감사 가능 프로세스
- 메시징: "AI-assisted evidence generation for human decision-makers"

### MCP 종속에 대해
- Engine(engine/)은 transport-agnostic으로 설계. Server.ts는 MCP adapter일 뿐
- REST API, SDK, CLI connector 추가 예정 (Phase 2-3)
- MCP가 industry standard 안 되더라도 engine은 독립 작동

### Solo + Protocol에 대해
- Markdown, SQLite, cURL = 1인이 만든 de facto standard. 공통점: "표준을 만들겠다"가 아니라 "문제를 풀다 보니 표준이 됨"
- 결론: Protocol-first X. Product-first → adoption → protocol 진화
- "Legal AI Verification Tool"로 유저 확보 → spec 공개 → protocol화

### 왜 아무도 Protocol을 안 만들었나
- 2024까지 AI governance = nice-to-have. EU AI Act deadline(2026.08)이 must-have 전환점
- 12개 팀이 2022-2024 시작 → 규제 forcing function 없었음
- VERI 타이밍: compliance deadline 6개월 전 = 최적
- 검증 기준: Waitlist 50명 + Legal GC 3명 인터뷰. 안 되면 No-Go

### Domain 선택 근거 (Legal)
- Pain: 700+ 법원 제재, Lexis 17% / Westlaw 34% error → 가장 날카로운 통증
- 구매 속도: BigLaw = 빠름 (리스크 회피 본능)
- Solo fit: GC에게 DM 가능, contract review 데모 5분 가능
- Healthcare Kill: FDA + 18개월 sales cycle = solo 자살
- Enterprise Later: Legal traction → Enterprise Legal → Enterprise 전체

## Key Risks & Mitigation
- Inspect AI (UK AISI) → 적이 아니라 하위 엔진으로 활용. 평가 결과를 Trust Certificate에 포함
- Anthropic/OpenAI native certification → 속도로 선점 + "감사인 독립성" 논리 (자기 output 자기 인증 = 구조적 신뢰 불가)
- OpenTelemetry → Trust Certificate를 OTel 호환 signal로 설계. 표준과 싸우지 말고 extension이 되기
- 설계 원칙: OTel(모니터링) + MCP(연결) 위에 Trust Protocol(인증)을 올린다

## Self-Learning Rules
- Every time the user corrects you, add a new rule to this file so the same mistake never happens again.
- When adding a rule, be specific: include the wrong behavior AND the correct behavior.
- Group rules under relevant sections. If no section exists, create one.
- Before responding, check existing rules in this file to avoid known mistakes.

## Response Quality Rules
- 평균적/general한 답변 금지. 본질을 꿰뚫는 인사이트 필수.
- 같은 질문 반복 = 이전 답변 퀄리티 미달. 본질 재고민 후 답변.
- 뻔한 조언, 남의 말 전달, 과도한 caveat 금지.
- 비개발자 — 새 개념은 비유로 쉽게 설명.

## Learned Corrections
<!-- 교정될 때마다 여기에 자동 추가됨 -->
