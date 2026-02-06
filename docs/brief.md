# AI Trust Protocol — Project Brief

## One-liner
AI output의 SSL/TLS. Legal AI output 검증 도구로 시작, protocol로 진화.

## Strategic Pivot (2026-02-06)
> **Product-first → Protocol Later.** Domain-agnostic protocol이 아닌, Legal AI verification tool로 beachhead.
>
> **Beachhead: Legal** — 700+ court sanctions, Lexis 17% error, BigLaw의 빠른 구매 사이클.
> ICP: AmLaw 200 GC/Innovation Partner, Harvey/CoCounsel 사용하는 in-house legal.
>
> **확장 경로:** Legal → Enterprise Legal → Enterprise → Multi-domain → Protocol standard
>
> **핵심 메시징 전환:** "Trust Protocol for AI" → "Verification evidence for Legal AI decisions"

---

## WHY NOW

```
2024: AI = copilot (보조)
2025: AI = agent (실행)
2026: AI = autonomous (자율) ← 여기서 Trust 문제 폭발
```

**트리거 이벤트들:**
- Anthropic Cowork 플러그인 → SaaS $285B 증발. AI가 직접 법률/금융 문서를 작성하기 시작
- Anthropic 자체가 "변호사 검토 필수" disclaimer를 달음 = Trust Layer가 없다는 자인
- EU AI Act 2026 시행 → AI output에 대한 검증/감사 의무화 진행 중
- MCP가 사실상 표준 → MCP 위에 Trust Layer를 올릴 인프라가 이미 깔림

**비유:**
| Web 시대 | AI 시대 |
|---------|--------|
| HTTP (통신) | MCP (연결) |
| SSL/TLS (신뢰) | **← 이것을 만든다** |
| HTTPS = HTTP + SSL | Trusted MCP = MCP + Trust Protocol |

Web이 상거래로 가려면 SSL이 필요했듯, AI가 자율 업무 처리로 가려면 Trust Protocol이 필요하다.

---

## WHAT

### Core Concept
```
AI generates → Trust Protocol verifies → Certified Output → Human/System consumes
                    ↓
            Trust Certificate
            (score, issues, evidence, recommendations)
```

### MCP Server: 핵심 Tools

```
verify_output(content, context, rules?)
→ Returns: TrustCertificate {
    score: 0-100,
    grade: "A+" | "A" | "B" | "C" | "F",
    issues: [{severity, type, description, location, suggestion}],
    checks_passed: ["factual", "consistent", "complete", ...],
    checks_failed: [],
    metadata: {model_used, verification_model, timestamp, rule_version}
  }

get_verification_rules(domain?)
→ 적용 가능한 검증 규칙 목록

add_custom_rule(rule_definition)
→ 사용자/도메인별 커스텀 규칙 추가

get_trust_history(content_hash)
→ 동일 콘텐츠의 이전 검증 이력
```

### 검증 엔진 레이어 (Phase별 확장)

**Layer 1 — Universal (MVP)**
- Hallucination detection: 사실 vs 생성된 정보 구분
- Internal consistency: 문서 내 자기 모순 탐지
- Completeness: 빠진 정보/섹션 탐지
- Source attribution: 출처 있는 주장 vs 없는 주장 분류

**Layer 2 — Quality**
- Logical coherence: 논리적 비약 탐지
- Tone/style consistency: 문서 내 톤 일관성
- Format compliance: 구조/포맷 규격 준수
- Ambiguity detection: 모호한 표현 식별

**Layer 3 — Domain Modules (플러그인)**
- Legal: 관할권별 법률 용어 정확성, 조항 완결성
- Finance: 수치 일관성, 규제 준수 (SOX, MiFID)
- Medical: 의학 정보 정확성, FDA 가이드라인 준수
- 누구나 만들 수 있는 오픈 모듈 시스템

---

## HOW — 실행 계획

### Phase 0: Validate (Week 1) ★ 지금
- [ ] 프로젝트 세팅 (Claude Code)
- [ ] 핵심 가설 정의: "AI output 검증에 대한 수요가 실재하는가?"
- [ ] 3-5명 타겟 유저 인터뷰 (법률/금융 종사자 중 AI 사용자)
- [ ] 경쟁 landscape 리서치

### Phase 1: MCP MVP (Week 2-3)
- [ ] MCP server scaffold (mcp-builder skill)
- [ ] verify_output 핵심 tool 구현
- [ ] Layer 1 검증 엔진 (hallucination + consistency + completeness)
- [ ] Trust Certificate 스키마 정의
- [ ] CLI 데모

### Phase 1.5: Legal Domain (Week 3-4)
- [ ] Legal-specific YAML rules (contract review, NDA triage, clause completeness)
- [ ] Legal terminology accuracy checker
- [ ] Jurisdiction-aware verification
- [ ] "Harvey AI output 검증" 데모 시나리오 구축
- [ ] Legal GC 3명 demo + feedback

### Phase 2: Intelligence (Week 5-6)
- [ ] Multi-model verification (Model A output → Model B가 검증)
- [ ] REST API connector (transport-agnostic)
- [ ] Confidence scoring algorithm

### Phase 3: Distribution (Week 6-8)
- [ ] Claude Code Skill로 패키징
- [ ] Cowork Plugin으로 패키징
- [ ] GitHub 오픈소스
- [ ] Developer documentation
- [ ] Protocol spec v0.1 공개

### Phase 4: Network (Week 8-12)
- [ ] Community 빌딩 (domain module 기여자)
- [ ] 엔터프라이즈 pilot 2-3개
- [ ] Trust Certificate 표준화 제안
- [ ] Series A 내러티브 준비 (별도 or 현 스타트업 피봇)

---

## 될놈될 체크

### Bull Case (왜 되는가)
1. **구조적 수요**: AI autonomy ↑ → Trust 수요 ↑. 비례 관계.
2. **규제 tailwind**: EU AI Act, 미국 행정명령 → AI output 감사 의무화 방향
3. **Protocol = winner-take-all**: SSL처럼 하나가 표준이 되면 끝
4. **MCP 위 구축**: 이미 깔린 인프라 활용. 별도 배포 인프라 불필요
5. **모델 업데이트에 면역**: 모델이 좋아져도 "자기 output 자기가 검증"은 신뢰 부족. 제3자 검증 필요

### Bear Case (왜 안 되는가)
1. **모델 자체가 해결**: OpenAI/Anthropic이 self-verification 내장하면?
   → 반론: 자기가 만든 걸 자기가 검증하는 건 "감사인 독립성" 위반. 회계 감사도 제3자가 하는 이유
2. **Generic trust는 팔기 어렵다**: 고객은 "법률 문서 검증"을 사지 "AI trust"를 사지 않음
   → 반론: Stripe도 처음엔 "결제 API"로 팔았지 "인터넷 금융 인프라"로 안 팔았음. GTM ≠ Vision
3. **Solo founder limitation**: Protocol 수준 인프라를 혼자 만들 수 있나?
   → 반론: MCP 자체가 Anthropic 한 팀이 만들었고, Claude Code로 개발하면 실질적으로 10인 팀 급
4. **오픈소스 비즈니스 모델 불명확**: 프로토콜 오픈소스하면 어디서 돈 버나?
   → Enterprise 기능 (감사 로그, compliance 리포트, SLA) = 유료 tier. Red Hat/Elastic 모델

### 판단
**천장은 A+, 실행 리스크가 핵심 변수.** Phase 0-1에서 수요 검증 + MVP 속도가 결정적.
Week 3까지 working MCP demo + 유저 3명 피드백이 go/no-go 기준.

---

## Flywheel

```
검증 규칙 많아짐 → 검증 품질 향상 → 더 많은 유저 사용
       ↑                                    ↓
  Domain module 기여        Trust Certificate 데이터 축적
       ↑                                    ↓
  커뮤니티 성장  ←←←←←←  표준으로 채택  ←←←←
```

핵심 엔진: **검증 규칙의 양과 질**. 이것이 쌓일수록 moat.

---

## Naming — VERI (확정)
- **VERI Protocol** (veriprotocol.ai — 도메인 가능 확인됨)
- Attest → 이미 선점 (attest.ai = consumer research, attestprotocol.com = blockchain)
- VERI = verify의 축약. 짧고, protocol 느낌, 법률 용어와도 가까움 (verification)

---

## Claude Code 프로젝트 시작 가이드

### Step 1: 프로젝트 생성
```bash
mkdir ai-trust-protocol && cd ai-trust-protocol
```

### Step 2: Claude Code 시작 & 초기화
```bash
claude
# Claude Code 내에서:
/init
```

### Step 3: CLAUDE.md 작성
/init 후 자동 생성되는 CLAUDE.md에 아래 내용 추가:

```markdown
# AI Trust Protocol

## Project Vision
AI output의 SSL/TLS. MCP 기반 AI 검증/인증 프로토콜.

## Tech Stack
- Runtime: Node.js (TypeScript)
- MCP SDK: @modelcontextprotocol/sdk
- Testing: Vitest
- Package Manager: npm

## Architecture
- /src/server.ts — MCP server entry point
- /src/engine/ — Verification engine (hallucination, consistency, completeness)
- /src/rules/ — Rule definitions (YAML)
- /src/types/ — Trust Certificate schema & types
- /tests/ — Test files

## Development Rules
- TDD: 테스트 먼저 작성, 구현은 그 다음
- Every tool must return structured TrustCertificate
- YAML rules are hot-reloadable
- All verification checks must be independently testable

## Self-Learning Rules
- Every time the user corrects you, add a new rule here.
- Be specific: wrong behavior AND correct behavior.
```

### Step 4: MCP 서버 스캐폴딩
Claude Code에서:
```
mcp-builder skill을 사용해서 MCP 서버 기본 구조를 만들어줘.
verify_output, get_verification_rules, add_custom_rule 3개 tool이 필요해.
```

### Step 5: 핵심 엔진 구현
```
verify_output tool의 핵심 로직을 구현해줘.
Layer 1: hallucination detection, internal consistency, completeness check.
각각 독립적인 모듈로 만들고, TDD로 진행.
```

---

## 경쟁 분석 (완료)
→ docs/COMPETITIVE-ANALYSIS.md 참조
- 12+ 플레이어 분석 완료. 핵심: 모두 "제품", "프로토콜" = 0.
- 가장 가까운: Guardrails AI (방화벽 vs 인증서)
- 주요 리스크: Inspect AI (UK AISI 정부 표준)

## Phase 0 Progress ✅ COMPLETE
- [x] 프로젝트 세팅 (Claude Code) ✅
- [x] 경쟁 landscape 리서치 ✅ (docs/COMPETITIVE-ANALYSIS.md)
- [x] 수요 검증 ✅ (docs/DEMAND-VALIDATION.md) — 인터넷 기반 5개 섹터 시그널 확인
- [x] 핵심 가설 검증 ✅ — "certification 표준 = 0" 확인. GO SIGNAL.
- [ ] 유저 인터뷰 3명 (병렬 진행 — Waitlist 랜딩 + LinkedIn 포스팅으로 대체 가능)

## Phase 0 Completion Notes
- Waitlist 랜딩 완료 + 배포 완료: https://waitlist-umber-iota.vercel.app
- 전략 챌린지 5개 → 답변 완료 → Strategic Pivot 확정 (이 문서 상단 참조)

## Current: Phase 1 진행 중
### 완료
- [x] MCP server scaffold ✅
- [x] verify_output tool (3개 체크: completeness, consistency, source_attribution) ✅
- [x] get_verification_rules tool ✅
- [x] add_custom_rule tool ✅
- [x] YAML rule engine ✅
- [x] 38 tests passing ✅

### Phase 1.5 완료 (Legal Domain)
- [x] Legal-specific YAML rules (rules/legal.yaml — 6개 규칙) ✅
- [x] Legal checks 5개 모듈 (engine/checks/legal.ts) ✅
- [x] Legal demo (examples/legal-demo.ts — 15개 이슈 탐지) ✅
- [x] 53 tests passing ✅

### 다음
1. ~~Waitlist 배포~~ ✅ https://waitlist-umber-iota.vercel.app (Web3Forms backend)
2. LinkedIn 포스팅 → 시그널 수집 시작 (docs/linkedin-post-draft.md)
3. README.md 작성
4. Transport-agnostic 검증: engine이 MCP 없이도 독립 실행 가능한지 확인
