# Google Sheets Waitlist Backend — 셋업 가이드

## 소요 시간: 5분

---

## Step 1: Google Sheet 생성

1. Google Drive → 새 Google Sheet 생성
2. 이름: `VERI Waitlist`
3. 첫 번째 행(헤더)에 이렇게 입력:

| A | B | C |
|---|---|---|
| timestamp | email | role |

---

## Step 2: Apps Script 생성

1. Sheet 상단 메뉴: **확장 프로그램 → Apps Script** 클릭
2. 기존 코드 전부 지우고, 아래 코드 붙여넣기:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date().toISOString(),
      data.email || '',
      data.role || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. **저장** (Ctrl+S)

---

## Step 3: 웹 앱으로 배포

1. Apps Script 상단: **배포 → 새 배포**
2. 설정:
   - 유형: **웹 앱**
   - 실행 권한: **나**
   - 액세스 권한: **모든 사용자**
3. **배포** 클릭
4. Google 계정 권한 허용 (첫 배포 시)
5. **웹 앱 URL 복사** ← 이걸 나한테 알려주면 됨

URL 형식: `https://script.google.com/macros/s/AKfycb.../exec`

---

## Step 4: 나한테 URL 알려주기

URL 알려주면 내가 `waitlist/index.html`에 바로 연결해줄게.

---

## 테스트 방법

배포 후 터미널에서:
```bash
curl -X POST YOUR_URL \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","role":"legal"}'
```

Sheet에 행이 추가되면 성공.
