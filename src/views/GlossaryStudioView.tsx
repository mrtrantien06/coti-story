import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Languages,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { ComicSeries, GlossaryTerm } from '../types/comic';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';
import { ClipTabs, type ClipTabItem } from '../components/ClipTabs';

export interface GlossaryStudioViewProps {
  allSeries: ComicSeries[];
  terms: GlossaryTerm[];
  onAddTerm: (term: Omit<GlossaryTerm, 'id'>) => void;
  onToggleLock: (id: string) => void;
  onDeleteTerm: (id: string) => void;
}

type GlossaryCategoryFilter = 'all' | GlossaryTerm['category'];
type PromptCompareMode = 'naive_mt' | 'koma_context';

const CATEGORY_META: Record<
  GlossaryTerm['category'],
  { label: string; shortTag: string }
> = {
  character: { label: 'Nhân vật', shortTag: 'CHAR' },
  pronoun: { label: 'Đại từ xưng hô', shortTag: 'PRONOUN' },
  skill: { label: 'Chiêu thức', shortTag: 'SKILL' },
  location: { label: 'Địa danh', shortTag: 'LOC' },
};

const PRONOUN_PRESETS = [
  'Ta / Ngươi',
  'Huynh / Muội',
  'Tôi / Tiền bối',
  'Bổn tọa / Ngươi',
  'Sư huynh / Đệ',
];

interface DialogueSample {
  id: string;
  genreLabel: string;
  originCode: 'KR_WEBTOON' | 'JP_RAW' | 'CN_MANHUA';
  rawLineA: string;
  romanizedA: string;
  speakerA: string;
  naiveLineA: string;
  contextLineA: string;
  rawLineB: string;
  speakerB: string;
  naiveLineB: string;
  contextLineB: string;
  injectedRules: string[];
}

const DIALOGUE_SAMPLES: DialogueSample[] = [
  {
    id: 'kr-gate',
    genreLabel: 'Thợ săn Hầm ngục (KR)',
    originCode: 'KR_WEBTOON',
    rawLineA: '이 게이트 앞에서 네놈을 베어 넘기겠다, 성진!',
    romanizedA: 'I geiteu ap-eseo nenom-eul be-eo neomgigessda, Seong-jin!',
    speakerA: 'Ma Vương Hắc Môn',
    naiveLineA: 'Tôi sẽ đánh bại bạn ở cổng này!',
    contextLineA: 'Ta sẽ chém đứt cánh cổng thẳm này trước mặt ngươi, Sung Jin!',
    rawLineB: '선배님, 뒤로 물러서 계십시오. 제 그림자가 맡겠습니다.',
    speakerB: 'Sung Jin (Thợ săn cấp S)',
    naiveLineB: 'Anh bạn lớn, hãy lùi lại phía sau. Bóng của tôi sẽ làm việc đó.',
    contextLineB: 'Tiền bối cứ lùi lại phía sau. Để Ảnh Binh của tôi kết liễu hắn.',
    injectedRules: [
      '네놈 → Ngươi (Khóa cặp: Ta / Ngươi)',
      '성진 → Sung Jin (Giữ nguyên tên riêng Hàn)',
      '선배님 → Tiền bối (Khóa cặp: Tôi / Tiền bối)',
    ],
  },
  {
    id: 'jp-blade',
    genreLabel: 'Kiếm khách Giang hồ (JP)',
    originCode: 'JP_RAW',
    rawLineA: '貴様…黒鉄の雨をどうやって見切った！？',
    romanizedA: 'Kisama... Kurogane no Ame wo dou yatte mikitta!?',
    speakerA: 'Kurogane Ren',
    naiveLineA: 'Bạn... làm thế nào bạn nhìn thấy cơn mưa sắt đen vậy!?',
    contextLineA: 'Ngươi... làm sao nhìn thấu được kiếm chiêu Hắc Thiết Vũ của ta!?',
    rawLineB: '兄上こそ、殺気が鈍っておりますぞ。',
    speakerB: 'Kurogane Shiori',
    naiveLineB: 'Anh trai, ý định giết người của bạn đang bị cùn đi đấy.',
    contextLineB: 'Huynh trưởng mới là người đang để sát khí rối loạn đấy, muội xin đắc tội!',
    injectedRules: [
      '貴様 → Ngươi (Khóa cặp: Ta / Ngươi)',
      '黒鉄の雨 → Hắc Thiết Vũ (Chiêu thức cố định)',
      '兄上 → Huynh trưởng (Khóa cặp: Huynh / Muội)',
    ],
  },
  {
    id: 'cn-cultivation',
    genreLabel: 'Tu tiên Cổ phong (CN)',
    originCode: 'CN_MANHUA',
    rawLineA: '尔等凡夫，也敢踏入本座的九霄天机阁？',
    romanizedA: 'Er deng fanfu, ye gan taru benzuo de Jiuxiao Tianji Ge?',
    speakerA: 'Cửu Tiêu Tông Chủ',
    naiveLineA: 'Các bạn người thường, cũng dám bước vào tòa nhà Cửu Tiêu của chỗ ngồi tôi?',
    contextLineA: 'Lũ phàm nhân các ngươi mà cũng dám đặt chân vào Cửu Tiêu Thiên Cơ Các của bổn tọa sao?',
    rawLineB: '师妹莫慌，结九曜剑阵迎敌！',
    speakerB: 'Đại Sư Huynh',
    naiveLineB: 'Em gái trường học đừng lo, buộc đội hình kiếm chín ngôi sao đón kẻ thù!',
    contextLineB: 'Sư muội chớ loạn, kết Cửu Diệu Kiếm Trận nghênh địch cùng huynh!',
    injectedRules: [
      '本座 / 尔等 → Bổn tọa / Các ngươi (Tông chủ uy áp)',
      '师妹 → Sư muội (Khóa cặp: Huynh / Muội)',
      '九霄天机阁 → Cửu Tiêu Thiên Cơ Các (Địa danh)',
    ],
  },
];

export function GlossaryStudioView({
  allSeries,
  terms,
  onAddTerm,
  onToggleLock,
  onDeleteTerm,
}: GlossaryStudioViewProps) {
  // Filter states
  const [seriesFilter, setSeriesFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<GlossaryCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Interactive Before / After Prompt Context Preview states
  const [compareMode, setCompareMode] = useState<PromptCompareMode>('koma_context');
  const [activeSampleId, setActiveSampleId] = useState<string>(DIALOGUE_SAMPLES[0].id);

  // Add New Glossary Rule inline form states
  const [formSeriesId, setFormSeriesId] = useState<string>(allSeries[0]?.id ?? '');
  const [rawTerm, setRawTerm] = useState<string>('');
  const [reading, setReading] = useState<string>('');
  const [translatedTerm, setTranslatedTerm] = useState<string>('');
  const [pronounPair, setPronounPair] = useState<string>('Ta / Ngươi');
  const [category, setCategory] = useState<GlossaryTerm['category']>('pronoun');
  const [note, setNote] = useState<string>('');

  const activeSample =
    DIALOGUE_SAMPLES.find((item) => item.id === activeSampleId) ?? DIALOGUE_SAMPLES[0];

  const lockedTermsCount = useMemo(
    () => terms.filter((item) => item.locked).length,
    [terms]
  );

  const seriesMap = useMemo(() => {
    const map = new Map<string, ComicSeries>();
    for (const s of allSeries) {
      map.set(s.id, s);
    }
    return map;
  }, [allSeries]);

  const categoryCounts = useMemo(() => {
    const base = seriesFilter === 'ALL' ? terms : terms.filter((t) => t.seriesId === seriesFilter);
    return {
      all: base.length,
      character: base.filter((t) => t.category === 'character').length,
      pronoun: base.filter((t) => t.category === 'pronoun').length,
      skill: base.filter((t) => t.category === 'skill').length,
      location: base.filter((t) => t.category === 'location').length,
    };
  }, [terms, seriesFilter]);

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return terms.filter((term) => {
      if (seriesFilter !== 'ALL' && term.seriesId !== seriesFilter) return false;
      if (categoryFilter !== 'all' && term.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        term.rawTerm.toLowerCase().includes(q) ||
        term.reading.toLowerCase().includes(q) ||
        term.translatedTerm.toLowerCase().includes(q) ||
        term.pronounPair.toLowerCase().includes(q) ||
        term.note.toLowerCase().includes(q)
      );
    });
  }, [terms, seriesFilter, categoryFilter, searchQuery]);

  const compareTabs: ClipTabItem<PromptCompareMode>[] = [
    {
      id: 'naive_mt',
      label: 'Dịch máy thông thường (Mất ngữ cảnh)',
      icon: <AlertTriangle size={14} />,
    },
    {
      id: 'koma_context',
      label: 'KOMA Context AI (Áp dụng Từ điển Xưng hô)',
      icon: <Sparkles size={14} />,
    },
  ];

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawTerm.trim() || !translatedTerm.trim()) return;

    const targetSeriesId =
      formSeriesId || (seriesFilter !== 'ALL' ? seriesFilter : allSeries[0]?.id ?? 'global');

    onAddTerm({
      seriesId: targetSeriesId,
      rawTerm: rawTerm.trim(),
      reading: reading.trim() || '—',
      translatedTerm: translatedTerm.trim(),
      category,
      pronounPair: pronounPair.trim() || 'Tự động theo ngữ cảnh',
      note: note.trim() || 'Khóa nhất quán xuyên suốt các chương kế tiếp.',
      locked: true,
    });

    setRawTerm('');
    setReading('');
    setTranslatedTerm('');
    setNote('');
  };

  const supportedLangCodes = LANGUAGE_OPTIONS.map((l) => l.shortCode).join(' · ');

  return (
    <div className="glossary-view">
      {/* ====================================================================
          HEADER & WHY COMIC AI TRANSLATION NEEDS PERSISTENT CONTEXT MEMORY
         ==================================================================== */}
      <section className="workspace-hero-section">
        <div className="wrap">
          <div className="workspace-header">
            <div className="workspace-title-block">
              <h1 className="workspace-title">
                Từ Điển Ngữ Cảnh &amp; Đại Từ Xưng Hô AI
              </h1>
              <p className="workspace-sub">
                Tiếng Nhật, Hàn, Trung trong truyện tranh thường lược bỏ chủ ngữ. Nếu dịch rời rạc
                từng trang, máy dịch sẽ biến <em>Ta / Ngươi</em>, <em>Huynh / Muội</em> hay{' '}
                <em>Tôi / Tiền bối</em> thành &ldquo;Tôi / Bạn&rdquo; vô hồn chỉ sau vài khung
                tranh. KOMA bơm trực tiếp bảng khóa xưng hô và tên riêng vào bộ nhớ LLM để giữ
                đúng giọng điệu nhân vật xuyên suốt hơn <strong className="mono-num">200+</strong>{' '}
                chương.
              </p>
            </div>

            <div className="workspace-metrics" aria-label="Thống kê bộ nhớ từ điển ngữ cảnh">
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">
                  {lockedTermsCount}/{terms.length}
                </span>
                <span className="workspace-metric-label">Quy tắc đang khóa</span>
              </div>
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">{allSeries.length} bộ</span>
                <span className="workspace-metric-label">Từ điển theo truyện</span>
              </div>
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">{LANGUAGE_OPTIONS.length} đích</span>
                <span className="workspace-metric-label">{supportedLangCodes}</span>
              </div>
            </div>
          </div>

          {/* ================================================================
              INTERACTIVE BEFORE / AFTER PROMPT CONTEXT PREVIEW CARD
             ================================================================ */}
          <div className="context-preview-card">
            <div className="context-preview-head">
              <div>
                <h2 className="context-preview-title">
                  Đối chiếu trực tiếp: Dịch máy mất ngữ cảnh và KOMA Context AI
                </h2>
                <p className="context-preview-sub">
                  Chuyển chế độ bên phải để xem cách khóa đại từ thay đổi lời thoại thực tế trong
                  khung bong bóng truyện.
                </p>
              </div>

              <div className="context-mode-switcher">
                <ClipTabs
                  items={compareTabs}
                  activeId={compareMode}
                  onChange={setCompareMode}
                  ariaLabel="Chế độ đối chiếu dịch máy và KOMA Context AI"
                />
              </div>
            </div>

            <div className="context-sample-bar">
              <span className="context-sample-label">Bối cảnh hội thoại mẫu:</span>
              <div className="filter-pill-row" role="group" aria-label="Chọn bối cảnh hội thoại mẫu">
                {DIALOGUE_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    className="filter-pill"
                    data-active={sample.id === activeSample.id}
                    onClick={() => setActiveSampleId(sample.id)}
                  >
                    <span
                      className="origin-badge"
                      data-origin={sample.originCode}
                    >
                      {ORIGIN_META[sample.originCode].shortLabel}
                    </span>
                    <span>{sample.genreLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="context-preview-grid">
              {/* Left column: Raw OCR input + Injected Glossary Tokens */}
              <div className="context-raw-pane">
                <div className="context-pane-header">
                  <Languages size={15} />
                  <span>Đầu vào Vision OCR &amp; Bộ nhớ Prompt</span>
                </div>

                <div className="raw-dialogue-box">
                  <span className="dialogue-speaker">{activeSample.speakerA} (Raw Bubble #01)</span>
                  <p className="dialogue-cjk">{activeSample.rawLineA}</p>
                  <span className="dialogue-romanized mono-num">{activeSample.romanizedA}</span>
                </div>

                <div className="raw-dialogue-box">
                  <span className="dialogue-speaker">{activeSample.speakerB} (Raw Bubble #02)</span>
                  <p className="dialogue-cjk">{activeSample.rawLineB}</p>
                </div>

                <div
                  className="injected-glossary-box"
                  data-active={compareMode === 'koma_context'}
                >
                  <div className="injected-glossary-head mono-num">
                    {compareMode === 'koma_context' ? (
                      <>
                        <Lock size={13} />
                        <span>SYSTEM PROMPT · GLOSSARY MEMORY: ENABLED</span>
                      </>
                    ) : (
                      <>
                        <Unlock size={13} />
                        <span>SYSTEM PROMPT · GLOSSARY MEMORY: BYPASSED</span>
                      </>
                    )}
                  </div>
                  <ul className="injected-rules-list mono-num">
                    {activeSample.injectedRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right column: Live Rendered Vietnamese Comic Dialogue */}
              <div
                className="context-output-pane"
                data-mode={compareMode}
              >
                <div className="context-pane-header">
                  {compareMode === 'koma_context' ? (
                    <>
                      <CheckCircle2 size={15} className="icon-ready" />
                      <span>Bản dịch dàn trang KOMA Context AI (Chuẩn văn phong thể loại)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={15} className="icon-warn" />
                      <span>Bản dịch máy thông thường (Sai vai vế, cứng nhắc)</span>
                    </>
                  )}
                </div>

                <div
                  className="preview-bubble-card"
                  data-quality={compareMode === 'koma_context' ? 'authentic' : 'stiff'}
                >
                  <div className="preview-bubble-meta">
                    <span className="dialogue-speaker">{activeSample.speakerA}</span>
                    <span className="preview-register-tag mono-num">
                      {compareMode === 'koma_context'
                        ? 'Khóa đại từ: Ta / Ngươi'
                        : 'Mất vai vế: Tôi / Bạn'}
                    </span>
                  </div>
                  <p className="preview-bubble-quote">
                    &ldquo;
                    {compareMode === 'koma_context'
                      ? activeSample.contextLineA
                      : activeSample.naiveLineA}
                    &rdquo;
                  </p>
                </div>

                <div
                  className="preview-bubble-card"
                  data-quality={compareMode === 'koma_context' ? 'authentic' : 'stiff'}
                >
                  <div className="preview-bubble-meta">
                    <span className="dialogue-speaker">{activeSample.speakerB}</span>
                    <span className="preview-register-tag mono-num">
                      {compareMode === 'koma_context'
                        ? 'Khóa kính ngữ & thuật ngữ'
                        : 'Dịch sát chữ nghĩa đen'}
                    </span>
                  </div>
                  <p className="preview-bubble-quote">
                    &ldquo;
                    {compareMode === 'koma_context'
                      ? activeSample.contextLineB
                      : activeSample.naiveLineB}
                    &rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          ADD NEW GLOSSARY RULE INLINE FORM
         ==================================================================== */}
      <section className="glossary-section" aria-labelledby="add-rule-heading">
        <div className="wrap">
          <form className="glossary-form-card" onSubmit={handleAddRuleSubmit}>
            <div className="glossary-form-head">
              <div>
                <h2 id="add-rule-heading" className="section-title">
                  Thêm quy tắc khóa từ vựng &amp; đại từ nhân xưng mới
                </h2>
                <p className="section-sub">
                  Mỗi quy tắc được lưu sẽ áp dụng tức thì cho toàn bộ các khung thoại OCR kế tiếp
                  của bộ truyện được chọn.
                </p>
              </div>
              <span className="glossary-lock-hint mono-num">
                <Lock size={13} />
                <span>Tự động khóa cứng vào Prompt</span>
              </span>
            </div>

            <div className="glossary-form-grid">
              <div className="form-field">
                <label htmlFor="glossary-series-select" className="form-label">
                  Bộ truyện áp dụng
                </label>
                <select
                  id="glossary-series-select"
                  value={formSeriesId}
                  onChange={(e) => setFormSeriesId(e.target.value)}
                  className="form-control"
                >
                  {allSeries.map((series) => (
                    <option key={series.id} value={series.id}>
                      {series.viTitle} ({ORIGIN_META[series.origin].shortLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="glossary-category-select" className="form-label">
                  Phân loại mục từ
                </label>
                <select
                  id="glossary-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GlossaryTerm['category'])}
                  className="form-control"
                >
                  <option value="character">Nhân vật</option>
                  <option value="pronoun">Đại từ xưng hô</option>
                  <option value="skill">Chiêu thức</option>
                  <option value="location">Địa danh</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="glossary-raw-input" className="form-label">
                  Từ gốc CJK (Kanji / Hangul / Hán tự)
                </label>
                <input
                  id="glossary-raw-input"
                  type="text"
                  required
                  value={rawTerm}
                  onChange={(e) => setRawTerm(e.target.value)}
                  placeholder="Ví dụ: 貴様 / 선배님 / 九霄阁"
                  className="form-control form-control-cjk"
                />
              </div>

              <div className="form-field">
                <label htmlFor="glossary-reading-input" className="form-label">
                  Phiên âm đọc (Romaji / Romanized)
                </label>
                <input
                  id="glossary-reading-input"
                  type="text"
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  placeholder="Ví dụ: Kisama / Seonbae-nim"
                  className="form-control mono-num"
                />
              </div>

              <div className="form-field">
                <label htmlFor="glossary-translated-input" className="form-label">
                  Bản dịch tiếng Việt khóa cố định
                </label>
                <input
                  id="glossary-translated-input"
                  type="text"
                  required
                  value={translatedTerm}
                  onChange={(e) => setTranslatedTerm(e.target.value)}
                  placeholder="Ví dụ: Ngươi / Tiền bối / Cửu Tiêu Các"
                  className="form-control"
                />
              </div>

              <div className="form-field">
                <label htmlFor="glossary-pronoun-input" className="form-label">
                  Cặp đại từ xưng hô hai chiều
                </label>
                <input
                  id="glossary-pronoun-input"
                  type="text"
                  value={pronounPair}
                  onChange={(e) => setPronounPair(e.target.value)}
                  placeholder="Ví dụ: Ta / Ngươi"
                  className="form-control"
                />
              </div>

              <div className="form-field form-field-wide">
                <label htmlFor="glossary-note-input" className="form-label">
                  Ghi chú ngữ cảnh quan hệ nhân vật
                </label>
                <input
                  id="glossary-note-input"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Dùng khi nhân vật chính đối đầu kẻ địch cấp cao hoặc nói với đàn anh..."
                  className="form-control"
                />
              </div>
            </div>

            <div className="glossary-form-footer">
              <div className="pronoun-presets-row" role="group" aria-label="Mẫu cặp xưng hô nhanh">
                <span className="pronoun-presets-label">Gợi ý cặp xưng hô:</span>
                {PRONOUN_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="preset-chip"
                    data-selected={pronounPair === preset}
                    onClick={() => setPronounPair(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <button type="submit" className="btn-primary">
                <Plus size={16} />
                <span>Lưu quy tắc dịch</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ====================================================================
          FILTER BAR & GLOSSARY RULES TABLE / LIST
         ==================================================================== */}
      <section className="glossary-section" aria-labelledby="glossary-table-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="glossary-table-heading" className="section-title">
                Danh sách quy tắc từ điển đang quản lý
              </h2>
              <p className="section-sub">
                Bật hoặc tạm mở khóa từng mục từ để kiểm nghiệm sự thay đổi giọng dịch ngay trên
                Trình đọc AI.
              </p>
            </div>

            <div className="glossary-toolbar-controls">
              <div className="glossary-search-field">
                <Search size={15} className="glossary-search-icon" />
                <input
                  type="search"
                  aria-label="Tìm kiếm thuật ngữ hoặc cặp đại từ"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm chữ CJK, phiên âm, bản dịch..."
                  className="glossary-search-input"
                />
              </div>

              <select
                aria-label="Lọc từ điển theo bộ truyện"
                value={seriesFilter}
                onChange={(e) => setSeriesFilter(e.target.value)}
                className="glossary-series-filter"
              >
                <option value="ALL">Tất cả bộ truyện ({terms.length})</option>
                {allSeries.map((series) => (
                  <option key={series.id} value={series.id}>
                    {series.viTitle} ({ORIGIN_META[series.origin].shortLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="filter-pill-row glossary-category-pills"
            role="group"
            aria-label="Lọc theo phân loại từ điển"
          >
            <button
              type="button"
              className="filter-pill"
              data-active={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
            >
              Tất cả (<span className="mono-num">{categoryCounts.all}</span>)
            </button>
            <button
              type="button"
              className="filter-pill"
              data-active={categoryFilter === 'character'}
              onClick={() => setCategoryFilter('character')}
            >
              Nhân vật (<span className="mono-num">{categoryCounts.character}</span>)
            </button>
            <button
              type="button"
              className="filter-pill"
              data-active={categoryFilter === 'pronoun'}
              onClick={() => setCategoryFilter('pronoun')}
            >
              Đại từ xưng hô (<span className="mono-num">{categoryCounts.pronoun}</span>)
            </button>
            <button
              type="button"
              className="filter-pill"
              data-active={categoryFilter === 'skill'}
              onClick={() => setCategoryFilter('skill')}
            >
              Chiêu thức (<span className="mono-num">{categoryCounts.skill}</span>)
            </button>
            <button
              type="button"
              className="filter-pill"
              data-active={categoryFilter === 'location'}
              onClick={() => setCategoryFilter('location')}
            >
              Địa danh (<span className="mono-num">{categoryCounts.location}</span>)
            </button>
          </div>

          {filteredTerms.length === 0 ? (
            <div className="empty-state-panel">
              <BookMarked size={20} className="empty-state-icon" />
              <p className="empty-state-title">Không tìm thấy quy tắc từ điển phù hợp</p>
              <p className="empty-state-desc">
                Thử xóa từ khóa tìm kiếm, đổi bộ lọc phân loại hoặc thêm quy tắc xưng hô mới ở
                biểu mẫu phía trên.
              </p>
            </div>
          ) : (
            <div className="glossary-table-wrap">
              <table className="glossary-table">
                <thead>
                  <tr>
                    <th scope="col">Từ gốc CJK &amp; Phiên âm</th>
                    <th scope="col">Bản dịch khóa cố định</th>
                    <th scope="col">Cặp xưng hô</th>
                    <th scope="col">Bộ truyện &amp; Ngữ cảnh</th>
                    <th scope="col" className="glossary-col-actions">
                      Trạng thái &amp; Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTerms.map((term) => {
                    const matchedSeries = seriesMap.get(term.seriesId);
                    const catInfo = CATEGORY_META[term.category];

                    return (
                      <tr
                        key={term.id}
                        className="glossary-row"
                        data-locked={term.locked ? 'true' : 'false'}
                      >
                        <td className="glossary-cell-raw">
                          <span className="glossary-raw-cjk">{term.rawTerm}</span>
                          <span className="glossary-reading mono-num">{term.reading}</span>
                        </td>

                        <td className="glossary-cell-translated">
                          <strong className="glossary-vi-term">{term.translatedTerm}</strong>
                          <span
                            className="glossary-category-badge"
                            data-category={term.category}
                          >
                            {catInfo.label}
                          </span>
                        </td>

                        <td className="glossary-cell-pronoun">
                          <span className="pronoun-pair-chip">{term.pronounPair}</span>
                        </td>

                        <td className="glossary-cell-context">
                          <div className="glossary-series-line">
                            {matchedSeries && (
                              <span
                                className="origin-badge"
                                data-origin={matchedSeries.origin}
                              >
                                {ORIGIN_META[matchedSeries.origin].shortLabel}
                              </span>
                            )}
                            <span className="glossary-series-name">
                              {matchedSeries ? matchedSeries.viTitle : 'Toàn cục'}
                            </span>
                          </div>
                          <p className="glossary-note-text">{term.note}</p>
                        </td>

                        <td className="glossary-cell-actions">
                          <div className="glossary-actions-group">
                            <button
                              type="button"
                              className="glossary-lock-btn"
                              data-locked={term.locked ? 'true' : 'false'}
                              aria-pressed={term.locked}
                              aria-label={
                                term.locked
                                  ? `Mở khóa quy tắc ${term.translatedTerm}`
                                  : `Khóa cứng quy tắc ${term.translatedTerm}`
                              }
                              onClick={() => onToggleLock(term.id)}
                            >
                              {term.locked ? <Lock size={13} /> : <Unlock size={13} />}
                              <span>{term.locked ? 'Đã khóa' : 'Tạm mở'}</span>
                            </button>

                            <button
                              type="button"
                              className="icon-btn glossary-delete-btn"
                              aria-label={`Xóa quy tắc ${term.rawTerm} (${term.translatedTerm})`}
                              title="Xóa quy tắc"
                              onClick={() => onDeleteTerm(term.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
