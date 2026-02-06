# AI Trust Protocol — Competitive Landscape

## CORE INSIGHT
12+ 플레이어 분석 결과: 모두 "제품"을 만들고 있고, "프로토콜/표준"을 만드는 곳 = 0.

## Landscape Map
```
                    Protocol/Standard
                         ↑
                    [빈 공간] ← 우리
                         |
         Guardrails AI --|-- Inspect AI (UK AISI)
                         |
    ─────────────────────┼─────────────────────
    Validation/Safety    |    Evaluation/Quality
                         |
    Guardrails AI        |    Patronus AI ($40M)
    Enkrypt AI           |    Galileo AI ($68M)
    Protect AI           |    Arize AI ($150M+)
                         |    LangSmith ($150M+ unicorn)
                         |    Deepchecks ($14M)
                         |    Braintrust / DeepEval
                         ↓
                    Product/SaaS
```

## TOP 4 Deep Dive

### Patronus AI — "AI Evaluation의 Datadog"
- **펀딩**: $40M (Series A). Meta ML 출신. ~34명
- **핵심**: 자체 모델(Glider 3.8B, Lynx)로 hallucination 탐지
- **고객**: OpenAI, HP, Pearson
- **약점**: 34명으로 스케일 한계, 공개 고객 3개뿐, 오픈소스 대안 위협
- **vs 우리**: 특정 벤더 "제품". 우리 프로토콜 위에 올라탈 수 있는 구조

### Galileo AI — "Hallucination Detection 선두"
- **펀딩**: $68M (Series B). Google AI(BERT), Uber AI 출신. ~142명
- **핵심**: Luna 모델(DeBERTa 440M). 97% 저렴, 11x 빠름. 834% YoY 매출 성장
- **고객**: Fortune 50 6개 (Comcast, Twilio)
- **약점**: Vendor lock-in, RAG 편중, 85% 정확도(15% 미스), 오픈소스 대안
- **vs 우리**: 우리 Layer 1 기능을 제품으로 파는 것. 우리는 상위 레이어

### Guardrails AI — "가장 가까운 경쟁자"
- **펀딩**: $7.5M (Seed). Apple ML 출신. 10명
- **핵심**: 오픈소스 validation 프레임워크. 100+ validator
- **고객**: Robinhood. 매출 ~$1.1M
- **약점**: 10명/1.1M = 초기, AWS Bedrock Guardrails와 경쟁, 데이터 moat 없음
- **vs 우리**: "방화벽"(차단) vs "SSL 인증서"(인증). 하나는 못 지나가게 막고, 하나는 신뢰를 증명

### Arize AI + LangSmith — "대형 플레이어"
- **펀딩**: 각각 $150M+. LangSmith = 유니콘 $1.25B
- **핵심**: Observability (무슨 일이 일어나는지 보여줌)
- **vs 우리**: "모니터링" vs "인증". 보완 관계. 같은 시장 아님

## 아무도 안 하는 것 (= 우리 기회)

| 기존 플레이어 | 우리 |
|-------------|------|
| Evaluation (점수) | **Certification (인증)** |
| Observability (모니터링) | **Trust Certificate (증명서)** |
| Validation (통과/차단) | **Protocol (표준 스키마)** |
| 특정 벤더 제품 | **벤더 중립 표준** |
| 개발자 도구 | **규제/감사 대응 인프라** |

## 주요 리스크

1. **Inspect AI (UK AISI)**: 영국 정부 주도 오픈소스 평가 프레임워크. Anthropic/DeepMind 채택. 정부 표준이 먼저 올 수 있음
2. **OpenTelemetry 흐름**: Arize/Phoenix가 observability 표준화 진행 중. certification도 이 위에 올라탈 수 있지만 속도 필요
3. **$150M+ 유니콘들**: LangSmith/Arize가 같은 방향 확장 가능. 선점이 핵심

## Go/No-go 기준 (Week 3)

**Go 조건:**
- Working MCP demo + Trust Certificate 생성 가능
- 법률/금융 종사자 3명 중 2/3+ "이 인증서 있으면 AI output 업무에 쓰겠다" Yes
- Guardrails AI, Inspect AI와 명확히 다른 포지셔닝 확인

**No-go 신호:**
- "그냥 Guardrails 쓰면 되지?" 반응 다수
- Anthropic/OpenAI native trust/certification 기능 발표
- UK AISI가 certification 방향으로 확장
