const CATS = [
  { id: 'prostate', icon: 'ti-gender-male', name: '전립선',     hint: '배뇨·전립선 비대' },
  { id: 'brain',    icon: 'ti-brain',       name: '뇌·인지',   hint: '집중력·기억력' },
  { id: 'eye',      icon: 'ti-eye',         name: '눈 건강',   hint: '황반·시력 보호' },
  { id: 'skin',     icon: 'ti-sparkles',    name: '피부·미용', hint: '피부 탄력·미백' },
  { id: 'liver',    icon: 'ti-flask',       name: '간 건강',   hint: '간 기능·해독' },
  { id: 'heart',    icon: 'ti-heart',       name: '심장·혈관', hint: '혈압·혈관 건강' },
  { id: 'joint',    icon: 'ti-run',         name: '관절·뼈',   hint: '연골·골밀도' },
  { id: 'immune',   icon: 'ti-shield',      name: '면역·항산화', hint: '면역력 강화' },
  { id: 'gut',      icon: 'ti-activity',    name: '장·소화',   hint: '장내 환경 개선' },
  { id: 'sleep',    icon: 'ti-moon',        name: '수면·스트레스', hint: '숙면·긴장 완화' },
  { id: 'male',     icon: 'ti-mars',        name: '남성기능',  hint: '활력·테스토스테론' },
  { id: 'female',   icon: 'ti-venus',       name: '여성건강',  hint: '호르몬·갱년기' },
];

let curCat = null;
let curSupps = [];
let curSupp = null;
let curTab = '전체';
let reviewData = null;

/* ── API 호출 ── */
async function callAPI(body) {
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ── 카테고리 렌더 ── */
function renderCats() {
  document.getElementById('catGrid').innerHTML = CATS.map(c => `
    <div class="cat-card ${curCat === c.id ? 'active' : ''}"
         onclick="pickCat('${c.id}')" role="button" tabindex="0"
         onkeydown="if(event.key==='Enter')pickCat('${c.id}')">
      <i class="ti ${c.icon} cat-icon" aria-hidden="true"></i>
      <div class="cat-name">${c.name}</div>
      <div class="cat-hint">${c.hint}</div>
    </div>
  `).join('');
}

/* ── 카테고리 선택 ── */
async function pickCat(id) {
  curCat = id; curSupps = []; curSupp = null; curTab = '전체'; reviewData = null;
  renderCats();

  const cat = CATS.find(c => c.id === id);
  const section = document.getElementById('resultSection');
  const area = document.getElementById('mainArea');

  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  area.innerHTML = `
    <div class="result-header">
      <i class="ti ${cat.icon}" aria-hidden="true"></i>
      ${cat.name} 영양제
    </div>
    <div class="loading-row">
      <div class="spinner"></div>
      <span>AI가 ${cat.name} 관련 영양제를 검색 중입니다...</span>
    </div>`;

  try {
    curSupps = await callAPI({ type: 'supplements', category: cat.name });
    renderSuppList(cat);
  } catch {
    area.innerHTML += `<div class="error-msg"><i class="ti ti-alert-circle"></i> 불러오기 실패. 잠시 후 다시 시도해주세요.</div>`;
  }
}

/* ── 영양제 목록 렌더 ── */
function renderSuppList(cat) {
  const area = document.getElementById('mainArea');
  area.innerHTML = `
    <div class="result-header">
      <i class="ti ${cat.icon}" aria-hidden="true"></i>
      ${cat.name} 영양제
    </div>
    <div class="supp-list" id="suppList"></div>
    <div id="revArea"></div>`;

  document.getElementById('suppList').innerHTML = curSupps.map((s, i) => `
    <div class="supp-row ${curSupp === i ? 'sel' : ''}"
         onclick="pickSupp(${i})" role="button" tabindex="0"
         onkeydown="if(event.key==='Enter')pickSupp(${i})">
      <div>
        <div class="s-name">${s.name}</div>
        <div class="s-desc">${s.desc}</div>
        <div class="s-badges">
          ${s.isTop     ? '<span class="bdg bdg-top">추천 TOP</span>' : ''}
          ${s.isPopular ? '<span class="bdg bdg-pop">인기</span>' : ''}
          ${s.isKfda    ? '<span class="bdg bdg-kfda">식약처 인정</span>' : ''}
        </div>
      </div>
      <i class="ti ti-chevron-right" style="color:var(--text3);font-size:18px" aria-hidden="true"></i>
    </div>`).join('');

  if (curSupp !== null) renderRevPanel();
}

/* ── 영양제 선택 ── */
function pickSupp(i) {
  curSupp = i; curTab = '전체'; reviewData = null;
  const cat = CATS.find(c => c.id === curCat);
  renderSuppList(cat);
  setTimeout(() => {
    document.getElementById('revArea')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
}

/* ── 리뷰 패널 렌더 ── */
function renderRevPanel() {
  const area = document.getElementById('revArea');
  if (!area) return;
  const s = curSupps[curSupp];
  area.innerHTML = `
    <div class="rev-panel">
      <div class="rev-head">
        <div class="rev-title">
          <i class="ti ti-messages" style="margin-right:6px" aria-hidden="true"></i>${s.name} 커뮤니티 리뷰
        </div>
        <span class="ai-tag"><i class="ti ti-robot" aria-hidden="true"></i> AI 수집</span>
      </div>
      <div id="revContent">
        <div class="empty-hint">
          <i class="ti ti-search" aria-hidden="true"></i>
          아래 버튼을 눌러 여러 커뮤니티의 리뷰를 AI로 수집하세요
        </div>
      </div>
      <button class="btn-fetch" id="fetchBtn" onclick="fetchReviews()">
        <i class="ti ti-sparkles" aria-hidden="true"></i>
        네이버·유튜브·클리앙·디씨·레딧 리뷰 AI로 수집하기
      </button>
    </div>`;
}

/* ── 리뷰 수집 ── */
async function fetchReviews() {
  const s = curSupps[curSupp];
  const btn = document.getElementById('fetchBtn');
  const content = document.getElementById('revContent');

  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div> 수집 중...';

  content.innerHTML = `
    <div class="loading-box"><div class="spinner"></div><span>네이버블로그 검색 중...</span></div>
    <div class="loading-box"><div class="spinner"></div><span>유튜브 리뷰 검색 중...</span></div>
    <div class="loading-box"><div class="spinner"></div><span>커뮤니티(클리앙·디씨·레딧) 검색 중...</span></div>`;

  try {
    reviewData = await callAPI({ type: 'reviews', supplement: s.name });
    renderReviews();
  } catch {
    content.innerHTML = `<div class="error-msg"><i class="ti ti-alert-circle"></i> 수집 실패. 다시 시도해주세요.</div>`;
    btn.disabled = false;
    btn.innerHTML = '<i class="ti ti-refresh"></i> 다시 시도';
  }
}

/* ── 리뷰 렌더 ── */
function renderReviews() {
  const content = document.getElementById('revContent');
  const btn = document.getElementById('fetchBtn');
  if (!reviewData || !content) return;

  const reviews = reviewData.reviews || [];
  const sources = ['전체', ...new Set(reviews.map(r => r.src))];
  const filtered = curTab === '전체' ? reviews : reviews.filter(r => r.src === curTab);
  const tot = reviewData.total || reviews.length || 1;
  const pos = reviewData.pos || 0;
  const neg = reviewData.neg || 0;
  const neu = reviewData.neu || 0;

  content.innerHTML = `
    <div class="score-wrap">
      <div>
        <div class="score-num">${tot}개</div>
        <div class="score-lbl">수집 리뷰</div>
      </div>
      <div class="bar-track">
        <div class="b-pos" style="width:${Math.round(pos / tot * 100)}%"></div>
        <div class="b-neg" style="width:${Math.round(neg / tot * 100)}%"></div>
        <div class="b-neu" style="width:${Math.round(neu / tot * 100)}%"></div>
      </div>
      <div class="score-legend">긍정 ${pos} · 부정 ${neg} · 중립 ${neu}</div>
    </div>
    ${reviewData.summary ? `<div class="rev-summary">${reviewData.summary}</div>` : ''}
    <div class="src-tabs">
      ${sources.map(s => `
        <button class="src-tab ${curTab === s ? 'act' : ''}"
                onclick="switchTab('${s}')">${s}</button>`).join('')}
    </div>
    ${filtered.length ? filtered.map(r => `
      <div class="rev-item">
        <div class="rev-meta">
          <span class="rev-src">${r.src}</span>
          <span class="sent ${r.sentiment === 'pos' ? 's-pos' : r.sentiment === 'neg' ? 's-neg' : 's-neu'}">
            ${r.sentiment === 'pos' ? '긍정' : r.sentiment === 'neg' ? '부정' : '중립'}
          </span>
        </div>
        <div class="rev-text">${r.text}</div>
        <a class="rev-link" href="${r.url}" target="_blank" rel="noopener noreferrer">
          <i class="ti ti-external-link" aria-hidden="true"></i> 원본 보기
        </a>
      </div>`).join('') : '<div class="empty-hint" style="padding:1rem"><i class="ti ti-search"></i>이 출처의 리뷰가 없습니다</div>'}`;

  btn.disabled = false;
  btn.innerHTML = '<i class="ti ti-refresh"></i> 리뷰 다시 수집하기';
}

/* ── 탭 전환 ── */
function switchTab(tab) {
  curTab = tab;
  renderReviews();
}

/* ── 글로벌 검색 ── */
async function globalSearch() {
  const q = document.getElementById('gSearch').value.trim();
  if (!q) return;

  curCat = null; curSupps = []; curSupp = null; curTab = '전체'; reviewData = null;
  renderCats();

  const section = document.getElementById('resultSection');
  const area = document.getElementById('mainArea');
  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  area.innerHTML = `
    <div class="result-header">
      <i class="ti ti-search" aria-hidden="true"></i> "${q}" 검색 결과
    </div>
    <div class="loading-row">
      <div class="spinner"></div>
      <span>AI가 "${q}" 정보를 검색 중입니다...</span>
    </div>`;

  try {
    const s = await callAPI({ type: 'search', supplement: q });
    curSupps = [s]; curSupp = 0;
    area.innerHTML = `
      <div class="result-header">
        <i class="ti ti-search" aria-hidden="true"></i> "${q}" 검색 결과
      </div>
      <div class="supp-list">
        <div class="supp-row sel">
          <div>
            <div class="s-name">${s.name}</div>
            <div class="s-desc">${s.desc}</div>
            <div class="s-badges">
              ${s.isTop     ? '<span class="bdg bdg-top">추천 TOP</span>' : ''}
              ${s.isPopular ? '<span class="bdg bdg-pop">인기</span>' : ''}
              ${s.isKfda    ? '<span class="bdg bdg-kfda">식약처 인정</span>' : ''}
            </div>
          </div>
        </div>
      </div>
      <div id="revArea"></div>`;
    renderRevPanel();
  } catch {
    area.innerHTML += `<div class="error-msg"><i class="ti ti-alert-circle"></i> 검색 실패. 다시 시도해주세요.</div>`;
  }
}

/* ── 엔터키 검색 ── */
document.getElementById('gSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') globalSearch();
});

/* ── 초기화 ── */
renderCats();
