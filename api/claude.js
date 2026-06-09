export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const { type, category, supplement } = req.body;

  let prompt = '';

  if (type === 'supplements') {
    prompt = `당신은 영양제 전문 데이터 수집 AI입니다.
"${category}" 관련 영양제 목록을 JSON으로만 반환하세요. 다른 설명 없이 순수 JSON만.

[
  {
    "name": "영양제명 (영문명)",
    "desc": "핵심 효능 15자 이내",
    "isTop": true/false,
    "isPopular": true/false,
    "isKfda": true/false
  }
]

규칙:
- 6~8개 항목
- isTop: 해당 분야 대표 영양제
- isPopular: 한국에서 많이 찾는 것
- isKfda: 식약처 기능성 인정 성분
- JSON 배열만 반환, 마크다운 코드블록 없이`;
  }

  else if (type === 'reviews') {
    prompt = `당신은 영양제 리뷰 수집 전문 AI입니다.
"${supplement}" 영양제에 대한 한국과 해외 주요 커뮤니티의 실제 리뷰 유형과 의견을 분석·요약하세요.

순수 JSON만 반환 (마크다운 없이):
{
  "total": 수집된 리뷰 수 (숫자),
  "pos": 긍정 수,
  "neg": 부정 수,
  "neu": 중립 수,
  "summary": "전반적 평가 2문장 요약",
  "reviews": [
    {
      "src": "출처명",
      "sentiment": "pos/neg/neu",
      "text": "리뷰 내용 요약 (실제 사용자 목소리 톤, 2-3문장)",
      "url": "해당 플랫폼 검색 URL"
    }
  ]
}

출처: 네이버블로그, 유튜브, 클리앙, 디씨인사이드, 레딧(r/Supplements)
- 각 출처 1~2개 리뷰, 총 6~8개
- 긍정/부정 의견 균형 포함
- 실제 사용자 톤
- JSON만, 다른 텍스트 없이`;
  }

  else if (type === 'search') {
    prompt = `"${supplement}" 영양제 정보를 JSON으로만 반환하세요.
{
  "name": "정확한 영양제명 (영문명)",
  "category": "해당 카테고리 (뇌·인지/눈 건강/피부·미용/간 건강/심장·혈관/전립선/관절·뼈/면역·항산화/장·소화/수면·스트레스/남성기능/여성건강 중 하나)",
  "desc": "효능 설명 2문장",
  "isTop": true/false,
  "isPopular": true/false,
  "isKfda": true/false
}
JSON만, 마크다운 없이`;
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'tools-2024-04-04'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        ...(type === 'reviews' && {
          tools: [{ type: 'web_search_20250305', name: 'web_search' }]
        }),
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const textBlock = data.content?.find(b => b.type === 'text');
    const raw = textBlock?.text || (type === 'supplements' ? '[]' : '{}');
    const clean = raw.replace(/```json|```/g, '').trim();

    const parsed = JSON.parse(clean);
    return res.status(200).json(parsed);

  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
}
