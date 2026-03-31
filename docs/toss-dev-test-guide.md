# Toss 개발환경 테스트 가이드 (장바구니 / 바로구매)

이 문서는 Toss MCP 문서를 기준으로 개발환경에서 결제 흐름을 검증하기 위한 최소 테스트 기준을 정리합니다.

## 기준

- 결제 요청은 `orderId`, `orderName`, `amount`, `successUrl`, `failUrl`를 포함해야 합니다.
- 성공 리다이렉트 쿼리의 `orderId`, `amount`는 서버에서 만든 주문 정보와 반드시 동일해야 합니다.
- 장바구니(`cart`)와 바로구매(`buyNow`) 흐름을 분리해 테스트해야 합니다.

## 환경 변수

- `NEXT_PUBLIC_TOSS_CLIENT_KEY`: 브라우저에서 SDK/결제위젯 초기화에 사용
- `TOSS_SECRET_KEY`: 서버에서 결제 승인/조회/취소 API 호출에 사용
- `TOSS_WEBHOOK_SECRET`: 웹훅 서명 검증에 사용

## 자동 테스트(로컬)

- 테스트 유틸: `lib/payments/tossDevTest.ts`
- 테스트 코드: `tests/unit/tossDevTest.spec.ts`

실행 명령어:

```bash
pnpm test
```

검증 항목:

1. 장바구니 다건 주문 시 총 금액 합산 및 주문명(`첫 상품 외 N건`) 생성
2. 바로구매 단건 주문 시 주문명 단건 처리
3. 성공 리다이렉트 파라미터(`paymentKey/orderId/amount`) 검증
4. 성공 리다이렉트 `amount` 불일치 시 실패 처리

## 수동 점검 체크리스트

### 1) 장바구니 결제

1. 상품 2개 이상 장바구니 추가
2. 결제 요청 직전 서버 기준 총액 계산 확인
3. 성공 리다이렉트에서 `orderId/amount` 비교
4. 승인 후 `purchases` 생성, `carts` 비움 확인

### 2) 바로구매

1. 상세 페이지에서 바로구매 요청
2. 단건 기준 `orderName`/`amount` 확인
3. 성공 리다이렉트 파라미터 검증
4. 해당 상품 구매 상태/본문 노출 전환 확인

## 실패 시나리오

- 결제 취소: `failUrl`로 이동하고 사용자 안내 토스트 출력
- 결제 금액 불일치: 승인 중단 후 주문 무효 처리
- 주문번호 불일치: 승인 중단 및 보안 로그 적재
