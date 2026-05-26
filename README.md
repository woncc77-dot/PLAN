# 골든래빗 일정 대시보드

Google Sheets(공개 CSV)와 연동되는 2025년 12월 일정 캘린더 대시보드입니다.

## 로컬 실행

```bash
npm install
cp .env.local.example .env.local   # 선택 — 없어도 기본 시트 ID로 동작
npm run dev
```

## Vercel 배포

`.env.local`은 Git에 올라가지 않으므로 **Vercel에 환경 변수를 따로 넣어야** 합니다.

1. [Vercel Dashboard](https://vercel.com) → 프로젝트 → **Settings** → **Environment Variables**
2. 아래 값 추가 (Production / Preview / Development 모두 체크 권장)

| Name | Value |
|------|--------|
| `SHEET_ID` | `1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24` |
| `SHEET_GID` | `0` |

3. **Deployments** → 최신 배포 → **⋯** → **Redeploy** (환경 변수는 재배포 후 적용)

환경 변수 없이 배포해도 위 시트 ID가 코드 기본값으로 사용됩니다. 다른 스프레드시트를 쓰려면 `SHEET_ID`만 Vercel에 설정하세요.

시트는 **링크가 있는 사용자에게 공개** 상태여야 CSV export가 동작합니다.

## 스프레드시트

- [2025년 12월 골든래빗 일정](https://docs.google.com/spreadsheets/d/1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24/edit)
