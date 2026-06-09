# 영양제 정보 통합 사이트

파편화된 영양제 정보를 한 곳에 모아 더 나은 선택을 돕는 AI 기반 정보 사이트.

---

## 폴더 구조

```
supplement-site/
├── api/
│   └── claude.js        ← 백엔드 API (Anthropic API 키 보관)
├── public/
│   ├── index.html       ← 메인 페이지
│   ├── css/style.css    ← 스타일시트
│   └── js/app.js        ← 프론트엔드 로직
├── vercel.json          ← Vercel 설정
└── README.md
```

---

## 배포 방법 (Vercel — 무료)

### 1단계: GitHub에 올리기

```bash
cd supplement-site
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOUR_ID/supplement-site.git
git push -u origin main
```

### 2단계: Vercel에 배포

1. https://vercel.com 접속 → GitHub 로그인
2. "New Project" → 방금 만든 저장소 선택
3. **Framework Preset**: Other
4. **Root Directory**: `supplement-site` (또는 루트)
5. **Environment Variables** 추가:
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (Anthropic Console에서 발급)
6. Deploy 클릭 → 자동 배포 완료

→ `https://your-project.vercel.app` 으로 접속 가능

### 3단계: 커스텀 도메인 연결

1. Vercel 프로젝트 → Settings → Domains
2. 구매한 도메인 입력 (예: `supple-info.com`)
3. 도메인 구매처(가비아, Namecheap 등)에서 DNS 설정:
   - **A 레코드**: `76.76.21.21`
   - **CNAME**: `cname.vercel-dns.com`
4. 10분~1시간 후 HTTPS 자동 적용

---

## 환경 변수

| 키 | 설명 |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic Console에서 발급 (https://console.anthropic.com) |

**중요**: API 키는 절대 코드에 직접 넣지 마세요. Vercel 환경변수에만 보관합니다.

---

## 주요 기능

- **카테고리별 영양제 목록**: AI가 실시간으로 해당 신체 부위 영양제 자동 수집
- **리뷰 애그리게이터**: 네이버블로그·유튜브·클리앙·디씨인사이드·레딧 리뷰를 AI가 수집·분류
- **긍정/부정/중립 분석**: 여러 커뮤니티 의견을 한눈에 파악
- **글로벌 검색**: 영양제 이름으로 직접 검색

---

## 다음 단계 (추후 개발)

- [ ] 영양제 상세 페이지 (성분, 복용법, 주의사항)
- [ ] A vs B 비교 기능
- [ ] 즐겨찾기 저장
- [ ] 인스타 맛집 지도 등 동일 구조 확장
