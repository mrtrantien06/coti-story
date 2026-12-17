import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  FileImage,
  Globe,
  Keyboard,
  Languages,
  Layers,
  Lock,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Rows3,
  Scan,
  ScanSearch,
  Sparkles,
  Type,
  User,
  Wand2,
} from 'lucide-react';
import { ComicSceneSvg } from '../components/ComicSceneSvg';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';
import type {
  ComicPage,
  ComicSeries,
  GlossaryTerm,
  LanguageOption,
  ReaderOverlayMode,
  ReadingLayoutMode,
  SourceOrigin,
  SpeechBubble,
  TargetLanguage,
  TypesetFontId,
} from '../types/comic';

export interface ReaderStudioViewProps {
  allSeries: ComicSeries[];
  activeSeries: ComicSeries;
  onSelectSeries: (seriesId: string) => void;
  targetLang: TargetLanguage;
  onTargetLangChange: (lang: TargetLanguage) => void;
  overlayMode: ReaderOverlayMode;
  onOverlayModeChange: (mode: ReaderOverlayMode) => void;
  glossaryTerms: GlossaryTerm[];
  onNotify: (
    title: string,
    detail: string,
    tone?: 'default' | 'success' | 'warning',
  ) => void;
}

const OVERLAY_MODES: ReadonlyArray<{
  id: ReaderOverlayMode;
  label: string;
}> = [
  { id: 'inpaint', label: 'AI Inpaint sạch' },
  { id: 'bilingual', label: 'Chạm xem song ngữ' },
  { id: 'xray', label: 'X-Ray khung OCR' },
  { id: 'raw', label: 'Ảnh Raw gốc' },
];

const TYPESET_FONTS: ReadonlyArray<{
  id: TypesetFontId;
  label: string;
}> = [
  { id: 'editorial-sans', label: 'Be Vietnam Editorial' },
  { id: 'comic-dialogue', label: 'Manga Dialogue' },
  { id: 'mono-tech', label: 'Mono Proof' },
];

const PIPELINE_TELEMETRY_STEPS = [
  { id: 'fetch_raw', label: '1. Fetch Raw Stream', ratio: 0.16, Icon: Globe },
  { id: 'detect_bubbles', label: '2. YOLOv9 Bubble', ratio: 0.19, Icon: Scan },
  { id: 'vision_ocr', label: '3. Vision OCR', ratio: 0.21, Icon: Eye },
  { id: 'llm_translate', label: '4. Context Glossary', ratio: 0.22, Icon: BookMarked },
  { id: 'inpaint_done', label: '5. Clean Inpaint', ratio: 0.22, Icon: Sparkles },
] as const;

function formatConfidence(value: number): string {
  const pct = value <= 1 ? value * 100 : value;
  return `${pct.toFixed(1)}%`;
}

function resolveOriginBadge(origin: SourceOrigin): string {
  const fallback: Record<SourceOrigin, string> = {
    JP_RAW: 'JP RAW',
    KR_WEBTOON: 'KR TOON',
    CN_MANHUA: 'CN MANHUA',
    EN_COMIC: 'EN COMIC',
  };
  const entry = (ORIGIN_META as unknown as Record<string, unknown>)[origin];
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    const rec = entry as Record<string, unknown>;
    const candidate =
      rec.shortLabel ?? rec.shortCode ?? rec.badge ?? rec.code ?? rec.label ?? rec.name;
    if (typeof candidate === 'string' && candidate.length > 0) {
      return candidate;
    }
  }
  return fallback[origin];
}

function renderOverlayIcon(mode: ReaderOverlayMode) {
  switch (mode) {
    case 'inpaint':
      return <Wand2 size={14} aria-hidden="true" />;
    case 'bilingual':
      return <Languages size={14} aria-hidden="true" />;
    case 'xray':
      return <ScanSearch size={14} aria-hidden="true" />;
    case 'raw':
      return <FileImage size={14} aria-hidden="true" />;
  }
}

export function ReaderStudioView({
  allSeries,
  activeSeries,
  onSelectSeries,
  targetLang,
  onTargetLangChange,
  overlayMode,
  onOverlayModeChange,
  glossaryTerms,
  onNotify,
}: ReaderStudioViewProps) {
  const [layoutMode, setLayoutMode] = useState<ReadingLayoutMode>('webtoon');
  const [typesetFont, setTypesetFont] = useState<TypesetFontId>('editorial-sans');
  const [activeChapterId, setActiveChapterId] = useState<string>(
    activeSeries.chapters[0]?.id ?? '',
  );
  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  const [selectedBubbleId, setSelectedBubbleId] = useState<string>(
    activeSeries.pages[0]?.bubbles[0]?.id ?? '',
  );
  const [customOverrides, setCustomOverrides] = useState<Record<string, string>>({});
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
  const [bilingualPeekMap, setBilingualPeekMap] = useState<Record<string, boolean>>({});
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(false);
  const [isLangSwitching, setIsLangSwitching] = useState<boolean>(false);

  const prevLangRef = useRef<TargetLanguage>(targetLang);

  // Sync chapter, page, and active bubble when activeSeries changes
  useEffect(() => {
    setActiveChapterId(activeSeries.chapters[0]?.id ?? '');
    setCurrentPageIdx(0);
    setSelectedBubbleId(activeSeries.pages[0]?.bubbles[0]?.id ?? '');
  }, [activeSeries.id, activeSeries.chapters, activeSeries.pages]);

  // 180ms blur crossfade mask when targetLang changes
  useEffect(() => {
    if (prevLangRef.current === targetLang) {
      return;
    }
    prevLangRef.current = targetLang;
    setIsLangSwitching(true);
    const timer = window.setTimeout(() => {
      setIsLangSwitching(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [targetLang]);

  // 0ms instant ArrowLeft / ArrowRight page navigation in paged mode
  useEffect(() => {
    if (layoutMode !== 'paged') {
      return;
    }

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.getAttribute('role') === 'slider')
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentPageIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentPageIdx((prev) =>
          Math.min(Math.max(0, activeSeries.pages.length - 1), prev + 1),
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [layoutMode, activeSeries.pages.length]);

  const pages = activeSeries.pages;
  const safePageIdx = currentPageIdx < pages.length ? currentPageIdx : 0;
  const activePagedPage: ComicPage | undefined = pages[safePageIdx] ?? pages[0];

  // Keep selected bubble synced to visible page in paged mode
  useEffect(() => {
    if (layoutMode !== 'paged' || !activePagedPage) {
      return;
    }
    const existsOnCurrentPage = activePagedPage.bubbles.some(
      (b) => b.id === selectedBubbleId,
    );
    if (!existsOnCurrentPage && activePagedPage.bubbles[0]) {
      setSelectedBubbleId(activePagedPage.bubbles[0].id);
    }
  }, [layoutMode, activePagedPage, selectedBubbleId]);

  const activeChapter = useMemo(
    () =>
      activeSeries.chapters.find((ch) => ch.id === activeChapterId) ??
      activeSeries.chapters[0],
    [activeSeries.chapters, activeChapterId],
  );

  // Locate selected bubble and its containing page
  const { selectedBubble, selectedBubblePage } = useMemo(() => {
    for (const page of pages) {
      const found = page.bubbles.find((b) => b.id === selectedBubbleId);
      if (found) {
        return { selectedBubble: found, selectedBubblePage: page };
      }
    }
    const fallbackPage = activePagedPage ?? pages[0];
    return {
      selectedBubble: fallbackPage?.bubbles[0],
      selectedBubblePage: fallbackPage,
    };
  }, [pages, selectedBubbleId, activePagedPage]);

  const activeLangMeta = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((item: LanguageOption) => item.code === targetLang) ??
      LANGUAGE_OPTIONS[0],
    [targetLang],
  );

  const buildOverrideKey = (bubbleId: string, lang: TargetLanguage = targetLang) =>
    `${activeSeries.id}:${bubbleId}:${lang}`;

  const getEffectiveBubbleText = (bubble: SpeechBubble): string => {
    const key = buildOverrideKey(bubble.id);
    if (Object.prototype.hasOwnProperty.call(customOverrides, key)) {
      return customOverrides[key];
    }
    return bubble.translations[targetLang];
  };

  const selectedOverrideKey = selectedBubble
    ? buildOverrideKey(selectedBubble.id)
    : '';
  const hasSelectedCustomOverride = selectedBubble
    ? Object.prototype.hasOwnProperty.call(customOverrides, selectedOverrideKey)
    : false;
  const isSelectedSaved = selectedBubble
    ? Boolean(savedOverrides[selectedOverrideKey])
    : false;
  const selectedEffectiveText = selectedBubble
    ? getEffectiveBubbleText(selectedBubble)
    : '';

  // Pipeline latency breakdown derived from active page
  const telemetrySteps = useMemo(() => {
    const totalMs = selectedBubblePage?.inpaintLatencyMs ?? 740;
    let allocated = 0;
    return PIPELINE_TELEMETRY_STEPS.map((step, index) => {
      const isLast = index === PIPELINE_TELEMETRY_STEPS.length - 1;
      const stepMs = isLast
        ? Math.max(40, totalMs - allocated)
        : Math.round(totalMs * step.ratio);
      allocated += stepMs;
      return {
        ...step,
        ms: stepMs,
      };
    });
  }, [selectedBubblePage]);

  // Series glossary with active-bubble match highlighting
  const seriesGlossary = useMemo(() => {
    const filtered = glossaryTerms.filter(
      (term) => term.seriesId === activeSeries.id,
    );
    if (!selectedBubble) {
      return filtered.map((term) => ({ term, isMatched: false }));
    }
    const rawText = selectedBubble.rawText;
    const speakerLower = selectedBubble.speaker.toLowerCase();
    const transLower = selectedEffectiveText.toLowerCase();

    return filtered
      .map((term) => {
        const termTransLower = term.translatedTerm.toLowerCase();
        const isMatched =
          rawText.includes(term.rawTerm) ||
          speakerLower.includes(termTransLower) ||
          transLower.includes(termTransLower);
        return { term, isMatched };
      })
      .sort((a, b) => Number(b.isMatched) - Number(a.isMatched));
  }, [glossaryTerms, activeSeries.id, selectedBubble, selectedEffectiveText]);

  const visiblePages = useMemo(() => {
    if (layoutMode === 'paged') {
      return activePagedPage ? [activePagedPage] : [];
    }
    return pages;
  }, [layoutMode, activePagedPage, pages]);

  const handleBubbleSelect = (bubble: SpeechBubble) => {
    setSelectedBubbleId(bubble.id);
    if (overlayMode === 'bilingual') {
      setBilingualPeekMap((prev) => ({
        ...prev,
        [bubble.id]: !prev[bubble.id],
      }));
    }
  };

  const handleEditorChange = (nextValue: string) => {
    if (!selectedBubble) return;
    const key = buildOverrideKey(selectedBubble.id);
    setCustomOverrides((prev) => ({
      ...prev,
      [key]: nextValue,
    }));
  };

  const handleRestoreAiText = () => {
    if (!selectedBubble) return;
    const key = buildOverrideKey(selectedBubble.id);
    setCustomOverrides((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSavedOverrides((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    onNotify(
      'Đã khôi phục bản dịch AI',
      `Khung thoại của ${selectedBubble.speaker} đã về bản dịch AI chuẩn.`,
      'default',
    );
  };

  const handleSaveCustomEdit = () => {
    if (!selectedBubble) return;
    const key = buildOverrideKey(selectedBubble.id);
    setCustomOverrides((prev) => ({
      ...prev,
      [key]: selectedEffectiveText,
    }));
    setSavedOverrides((prev) => ({
      ...prev,
      [key]: true,
    }));
    onNotify(
      'Đã lưu bản sửa Typeset',
      `Cập nhật khung thoại ${selectedBubble.speaker} (${targetLang.toUpperCase()}).`,
      'success',
    );
  };

  const handleInsertGlossaryTerm = (term: GlossaryTerm) => {
    if (!selectedBubble) return;
    const key = buildOverrideKey(selectedBubble.id);
    const current = selectedEffectiveText.trim();
    const nextText = current.includes(term.translatedTerm)
      ? current
      : `${current} ${term.translatedTerm}`.trim();
    setCustomOverrides((prev) => ({
      ...prev,
      [key]: nextText,
    }));
    onNotify(
      'Đã áp dụng thuật ngữ Glossary',
      `${term.rawTerm} → ${term.translatedTerm}`,
      'default',
    );
  };

  return (
    <section
      className="reader-studio"
      data-layout={layoutMode}
      data-overlay={overlayMode}
      data-font={typesetFont}
      aria-label="KOMA AI Live Reader Studio"
    >
      <div className="wrap reader-shell">
      {/* Top Reader Control Bar */}
      <header className="reader-toolbar">
        <div className="reader-toolbar-group reader-toolbar-group--selectors">
          {/* Series Selector */}
          <label className="reader-field">
            <span className="reader-field-label">
              <BookOpen size={13} aria-hidden="true" />
              <span>Bộ truyện</span>
            </span>
            <select
              className="reader-select"
              value={activeSeries.id}
              onChange={(e) => onSelectSeries(e.target.value)}
              aria-label="Chọn bộ truyện"
            >
              {allSeries.map((series) => (
                <option key={series.id} value={series.id}>
                  [{resolveOriginBadge(series.origin)}] {series.viTitle}
                </option>
              ))}
            </select>
          </label>

          {/* Chapter Selector */}
          <label className="reader-field">
            <span className="reader-field-label">
              <Layers size={13} aria-hidden="true" />
              <span>Chương</span>
            </span>
            <select
              className="reader-select"
              value={activeChapter?.id ?? ''}
              onChange={(e) => {
                setActiveChapterId(e.target.value);
                setCurrentPageIdx(0);
              }}
              aria-label="Chọn chương truyện"
            >
              {activeSeries.chapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>
                  Ch.{chapter.number} — {chapter.viTitle} ({chapter.rawTitle})
                </option>
              ))}
            </select>
          </label>

          {/* Layout Mode Toggle */}
          <div
            className="reader-layout-toggle"
            role="group"
            aria-label="Chế độ bố cục đọc"
          >
            <button
              type="button"
              className={`reader-layout-btn${layoutMode === 'webtoon' ? ' is-active' : ''}`}
              aria-pressed={layoutMode === 'webtoon'}
              onClick={() => setLayoutMode('webtoon')}
            >
              <Rows3 size={14} aria-hidden="true" />
              <span>Cuộn dọc Webtoon</span>
            </button>
            <button
              type="button"
              className={`reader-layout-btn${layoutMode === 'paged' ? ' is-active' : ''}`}
              aria-pressed={layoutMode === 'paged'}
              onClick={() => setLayoutMode('paged')}
            >
              <Columns2 size={14} aria-hidden="true" />
              <span>Lật trang Manga</span>
            </button>
          </div>
        </div>

        <div className="reader-toolbar-group reader-toolbar-group--modes">
          {/* 4 Overlay Mode Buttons */}
          <div
            className="reader-overlay-modes"
            role="group"
            aria-label="Chế độ lớp phủ dịch thuật AI"
          >
            {OVERLAY_MODES.map((mode) => {
              const isActive = overlayMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  className={`reader-mode-btn${isActive ? ' is-active' : ''}`}
                  data-mode={mode.id}
                  data-active={isActive ? 'true' : 'false'}
                  aria-pressed={isActive}
                  onClick={() => onOverlayModeChange(mode.id)}
                >
                  {renderOverlayIcon(mode.id)}
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          {/* Target Language Selector */}
          <label className="reader-field reader-field--compact">
            <span className="reader-field-label">
              <Languages size={13} aria-hidden="true" />
              <span>Đích</span>
            </span>
            <select
              className="reader-select reader-select--compact"
              value={targetLang}
              onChange={(e) => onTargetLangChange(e.target.value as TargetLanguage)}
              aria-label="Ngôn ngữ dịch đích"
            >
              {LANGUAGE_OPTIONS.map((lang: LanguageOption) => (
                <option key={lang.code} value={lang.code}>
                  {lang.shortCode} · {lang.label}
                </option>
              ))}
            </select>
          </label>

          {/* Typeset Font Selector */}
          <label className="reader-field reader-field--compact">
            <span className="reader-field-label">
              <Type size={13} aria-hidden="true" />
              <span>Font chữ</span>
            </span>
            <select
              className="reader-select reader-select--compact"
              value={typesetFont}
              onChange={(e) => setTypesetFont(e.target.value as TypesetFontId)}
              aria-label="Phông chữ Typeset"
            >
              {TYPESET_FONTS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </label>

          {/* Mobile Responsive Inspector Drawer Trigger */}
          <button
            type="button"
            className={`reader-inspector-toggle${inspectorOpen ? ' is-active' : ''}`}
            aria-expanded={inspectorOpen}
            aria-controls="reader-inspector-panel"
            onClick={() => setInspectorOpen((prev) => !prev)}
          >
            {inspectorOpen ? (
              <PanelRightClose size={15} aria-hidden="true" />
            ) : (
              <PanelRightOpen size={15} aria-hidden="true" />
            )}
            <span>Biên tập AI</span>
          </button>
        </div>
      </header>

      {/* Zero-Latency Keyboard Shortcuts Hint Strip */}
      <div className="reader-shortcut-strip">
        <div className="reader-shortcut-items">
          <Keyboard size={14} aria-hidden="true" />
          <span className="reader-shortcut-lead">Phím tắt 0ms:</span>
          <span className="reader-shortcut-item">
            <kbd className="reader-kbd mono-num">[R]</kbd> Giữ/Đổi Raw
          </span>
          <span className="reader-shortcut-sep" aria-hidden="true">
            ·
          </span>
          <span className="reader-shortcut-item">
            <kbd className="reader-kbd mono-num">[B]</kbd> X-Ray OCR
          </span>
          <span className="reader-shortcut-sep" aria-hidden="true">
            ·
          </span>
          <span className="reader-shortcut-item">
            <kbd className="reader-kbd mono-num">[←/→]</kbd> Chuyển trang
          </span>
        </div>

        <div className="reader-stream-meta mono-num">
          <span>{activeSeries.sourceDomain}</span>
          <span aria-hidden="true">·</span>
          <span>
            {activeChapter
              ? `Ch.${activeChapter.number} (${activeChapter.pageCount} trang)`
              : `${pages.length} trang mẫu`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="reader-stream-ready">
            Inpaint TB {activeSeries.avgLatencySec.toFixed(2)}s
          </span>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div
        className={`reader-workspace${inspectorOpen ? ' is-inspector-open' : ''}`}
        data-inspector-open={inspectorOpen ? 'true' : 'false'}
      >
        {/* Left Column: Comic Canvas */}
        <div className="reader-canvas-column">
          {layoutMode === 'paged' && activePagedPage && (
            <nav
              className="reader-pager"
              aria-label="Điều hướng trang Manga (0ms)"
            >
              <button
                type="button"
                className="reader-pager-btn"
                disabled={safePageIdx === 0}
                onClick={() => setCurrentPageIdx((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Trang trước</span>
              </button>

              <div className="reader-pager-center">
                <div className="reader-pager-pills" role="group" aria-label="Chọn trang">
                  {pages.map((p, idx) => {
                    const isCurrent = idx === safePageIdx;
                    return (
                      <button
                        key={p.pageNumber}
                        type="button"
                        className={`reader-pager-pill mono-num${isCurrent ? ' is-active' : ''}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={() => setCurrentPageIdx(idx)}
                      >
                        {String(p.pageNumber).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
                <span className="reader-pager-title">
                  Trang {String(activePagedPage.pageNumber).padStart(2, '0')}/
                  {String(pages.length).padStart(2, '0')} · {activePagedPage.title}
                </span>
              </div>

              <button
                type="button"
                className="reader-pager-btn"
                disabled={safePageIdx >= pages.length - 1}
                onClick={() =>
                  setCurrentPageIdx((prev) => Math.min(pages.length - 1, prev + 1))
                }
              >
                <span>Trang sau</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </nav>
          )}

          <div
            className={`reader-page-stream reader-page-stream--${layoutMode}`}
            data-instant={layoutMode === 'paged' ? 'true' : undefined}
          >
            {visiblePages.map((page) => (
              <article
                key={page.pageNumber}
                className="reader-page-card"
                data-overlay-mode={overlayMode}
                data-typeset-font={typesetFont}
              >
                <div className="reader-page-header">
                  <div className="reader-page-header-left">
                    <span className="reader-page-num mono-num">
                      P.{String(page.pageNumber).padStart(2, '0')}
                    </span>
                    <strong className="reader-page-title">{page.title}</strong>
                  </div>
                  <div className="reader-page-header-right mono-num">
                    <span>{page.bubbles.length} khung thoại</span>
                    <span aria-hidden="true">·</span>
                    <span className="reader-page-latency">
                      Inpaint {page.inpaintLatencyMs}ms
                    </span>
                  </div>
                </div>

                <div
                  className="reader-page-stage"
                  data-switching={isLangSwitching ? 'true' : 'false'}
                >
                  <ComicSceneSvg
                    sceneId={page.sceneId}
                    variant={page.variant}
                    className="reader-scene-svg"
                    showRawSfx={overlayMode === 'raw'}
                  />

                  <div
                    className="reader-bubble-layer"
                    data-switching={isLangSwitching ? 'true' : 'false'}
                  >
                    {page.bubbles.map((bubble, bIdx) => {
                      const isSelected = selectedBubble?.id === bubble.id;
                      const overrideKey = buildOverrideKey(bubble.id);
                      const isEdited = Object.prototype.hasOwnProperty.call(
                        customOverrides,
                        overrideKey,
                      );
                      const translatedText = getEffectiveBubbleText(bubble);
                      const isBilingualPeek = Boolean(bilingualPeekMap[bubble.id]);
                      const isRawVertical =
                        overlayMode === 'raw' && Boolean(bubble.verticalRaw);

                      return (
                        <button
                          key={bubble.id}
                          type="button"
                          className={[
                            'reader-bubble',
                            `reader-bubble--${bubble.shape}`,
                            `reader-bubble--mode-${overlayMode}`,
                            `reader-font--${typesetFont}`,
                            isRawVertical ? 'reader-bubble--vertical' : '',
                            isSelected ? 'is-selected' : '',
                            isEdited ? 'is-edited' : '',
                            isBilingualPeek ? 'is-peek' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          data-shape={bubble.shape}
                          data-mode={overlayMode}
                          data-selected={isSelected ? 'true' : 'false'}
                          data-edited={isEdited ? 'true' : 'false'}
                          data-peek={isBilingualPeek ? 'true' : 'false'}
                          data-vertical={isRawVertical ? 'true' : undefined}
                          data-switching={isLangSwitching ? 'true' : 'false'}
                          style={{
                            left: `${bubble.x}%`,
                            top: `${bubble.y}%`,
                            width: `${bubble.width}%`,
                            minHeight: `${bubble.height}%`,
                          }}
                          onClick={() => handleBubbleSelect(bubble)}
                          aria-pressed={isSelected}
                          aria-label={`Khung thoại ${bIdx + 1} (${bubble.speaker}): ${
                            overlayMode === 'raw' ? bubble.rawText : translatedText
                          }`}
                        >
                          {overlayMode === 'xray' && (
                            <span className="reader-xray-header mono-num">
                              <span>
                                #{bIdx + 1} · {formatConfidence(bubble.ocrConfidence)}
                              </span>
                              <span>
                                {Math.round(bubble.x)},{Math.round(bubble.y)} ·{' '}
                                {Math.round(bubble.width)}×{Math.round(bubble.height)}
                              </span>
                            </span>
                          )}

                          {overlayMode === 'raw' ? (
                            <span className="reader-bubble-raw-text">
                              {bubble.rawText}
                            </span>
                          ) : (
                            <span className="reader-bubble-translated">
                              {translatedText}
                            </span>
                          )}

                          {overlayMode === 'bilingual' && (
                            <span className="reader-bubble-bilingual">
                              <span className="reader-bubble-bilingual-raw">
                                {bubble.rawText}
                              </span>
                              <span className="reader-bubble-bilingual-roman">
                                {bubble.romanized}
                              </span>
                            </span>
                          )}

                          {overlayMode === 'xray' && (
                            <span className="reader-xray-raw">{bubble.rawText}</span>
                          )}

                          {isEdited && overlayMode !== 'raw' && (
                            <span
                              className="reader-bubble-edited-tag"
                              title="Đã chỉnh sửa thủ công"
                            >
                              Sửa
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {layoutMode === 'paged' && activePagedPage && pages.length > 1 && (
            <div className="reader-pager reader-pager--bottom">
              <button
                type="button"
                className="reader-pager-btn"
                disabled={safePageIdx === 0}
                onClick={() => setCurrentPageIdx((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Trang trước</span>
              </button>
              <span className="reader-pager-status mono-num">
                Trang {String(activePagedPage.pageNumber).padStart(2, '0')} /{' '}
                {String(pages.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="reader-pager-btn"
                disabled={safePageIdx >= pages.length - 1}
                onClick={() =>
                  setCurrentPageIdx((prev) => Math.min(pages.length - 1, prev + 1))
                }
              >
                <span>Trang sau</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Inspector Panel */}
        <aside
          id="reader-inspector-panel"
          className={`reader-inspector${inspectorOpen ? ' is-open' : ''}`}
          aria-label="Trình Biên Tập Khung Thoại & Luồng AI"
        >
          <div className="reader-inspector-header">
            <div>
              <h2 className="reader-inspector-title">
                Trình Biên Tập Khung Thoại &amp; Luồng AI
              </h2>
              <p className="reader-inspector-subtitle mono-num">
                {selectedBubblePage
                  ? `P.${String(selectedBubblePage.pageNumber).padStart(2, '0')} · ${selectedBubblePage.inpaintLatencyMs}ms`
                  : 'Luồng dịch trực tiếp'}{' '}
                · Đích: {activeLangMeta?.shortCode ?? targetLang.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              className="reader-inspector-close"
              onClick={() => setInspectorOpen(false)}
              aria-label="Đóng bảng biên tập"
            >
              <PanelRightClose size={16} aria-hidden="true" />
            </button>
          </div>

          {/* 5-Step AI Pipeline Telemetry Strip */}
          <section
            className="reader-pipeline-card"
            aria-label="Trạng thái 5 bước xử lý AI"
          >
            <div className="reader-section-head">
              <span className="reader-section-title">Luồng AI Pipeline (5 bước)</span>
              <span className="reader-pipeline-total mono-num">
                {selectedBubblePage?.inpaintLatencyMs ?? 740}ms
              </span>
            </div>

            <ol className="reader-pipeline-strip">
              {telemetrySteps.map((step) => {
                const StepIcon = step.Icon;
                return (
                  <li key={step.id} className="reader-pipeline-step is-done">
                    <span className="reader-pipeline-step-left">
                      <CheckCircle2
                        size={13}
                        className="reader-pipeline-check"
                        aria-hidden="true"
                      />
                      <StepIcon
                        size={13}
                        className="reader-pipeline-icon"
                        aria-hidden="true"
                      />
                      <span className="reader-pipeline-label">{step.label}</span>
                    </span>
                    <span className="reader-pipeline-ms mono-num">{step.ms}ms</span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Active Selected Bubble Inspector */}
          {selectedBubble && selectedBubblePage && (
            <section
              className="reader-bubble-inspector"
              aria-label="Chi tiết khung thoại đang chọn"
            >
              {/* Quick Bubble Selector Tabs for Current Page */}
              <div
                className="reader-bubble-tabs"
                role="tablist"
                aria-label="Khung thoại trong trang"
              >
                {selectedBubblePage.bubbles.map((b, idx) => {
                  const isCurrent = b.id === selectedBubble.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      className={`reader-bubble-tab${isCurrent ? ' is-active' : ''}`}
                      onClick={() => setSelectedBubbleId(b.id)}
                    >
                      <span className="mono-num">#{idx + 1}</span>
                      <span>{b.speaker}</span>
                    </button>
                  );
                })}
              </div>

              {/* Speaker & OCR Confidence */}
              <div className="reader-meta-grid">
                <div className="reader-meta-cell">
                  <span className="reader-meta-label">
                    <User size={12} aria-hidden="true" />
                    <span>Nhân vật / Khung</span>
                  </span>
                  <strong className="reader-meta-value">
                    {selectedBubble.speaker}
                  </strong>
                </div>
                <div className="reader-meta-cell">
                  <span className="reader-meta-label">
                    <ScanSearch size={12} aria-hidden="true" />
                    <span>Độ tin cậy OCR</span>
                  </span>
                  <strong className="reader-meta-value reader-meta-value--ready mono-num">
                    {formatConfidence(selectedBubble.ocrConfidence)}
                  </strong>
                </div>
              </div>

              {/* Original Raw CJK + Romanization */}
              <div className="reader-raw-card">
                <div className="reader-raw-card-head">
                  <span className="reader-section-title">Văn bản Raw &amp; Phiên âm</span>
                  <span className="reader-coords-tag mono-num">
                    x:{Math.round(selectedBubble.x)}% y:{Math.round(selectedBubble.y)}%
                  </span>
                </div>
                <p className="reader-raw-cjk">{selectedBubble.rawText}</p>
                <p className="reader-raw-roman">{selectedBubble.romanized}</p>
              </div>

              {/* Applied Pronoun Rule */}
              <div className="reader-pronoun-card">
                <span className="reader-pronoun-label">Quy tắc xưng hô ngữ cảnh</span>
                <p className="reader-pronoun-rule">{selectedBubble.pronounRule}</p>
              </div>

              {/* Live Editable Translation Textarea */}
              <div className="reader-editor-card">
                <div className="reader-editor-head">
                  <label
                    htmlFor="reader-bubble-editor"
                    className="reader-section-title"
                  >
                    Bản dịch Typeset ({activeLangMeta?.label ?? targetLang.toUpperCase()})
                  </label>
                  <span
                    className={`reader-editor-badge${
                      hasSelectedCustomOverride ? ' is-custom' : ''
                    }`}
                  >
                    {isSelectedSaved
                      ? 'Đã lưu bản sửa'
                      : hasSelectedCustomOverride
                        ? 'Đang chỉnh trực tiếp'
                        : 'Bản AI chuẩn'}
                  </span>
                </div>

                <textarea
                  id="reader-bubble-editor"
                  className="reader-editor-textarea"
                  rows={3}
                  value={selectedEffectiveText}
                  onChange={(e) => handleEditorChange(e.target.value)}
                  placeholder="Nhập lời thoại hiệu đính..."
                />

                <div className="reader-editor-actions">
                  <button
                    type="button"
                    className="reader-btn-secondary"
                    disabled={!hasSelectedCustomOverride}
                    onClick={handleRestoreAiText}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Khôi phục bản AI</span>
                  </button>
                  <button
                    type="button"
                    className="reader-btn-primary btn-primary"
                    onClick={handleSaveCustomEdit}
                  >
                    <Check size={14} aria-hidden="true" />
                    <span>Lưu bản sửa</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Matched Glossary Terms for this Series */}
          <section
            className="reader-glossary-card"
            aria-label="Từ điển thuật ngữ áp dụng cho truyện"
          >
            <div className="reader-section-head">
              <span className="reader-section-title">
                Glossary ngữ cảnh ({seriesGlossary.length})
              </span>
              <span className="reader-glossary-origin mono-num">
                {resolveOriginBadge(activeSeries.origin)}
              </span>
            </div>

            {seriesGlossary.length === 0 ? (
              <p className="reader-glossary-empty">
                Chưa có thuật ngữ cố định cho bộ truyện này.
              </p>
            ) : (
              <ul className="reader-glossary-list">
                {seriesGlossary.map(({ term, isMatched }) => (
                  <li
                    key={term.id}
                    className={`reader-glossary-item${isMatched ? ' is-matched' : ''}`}
                    data-matched={isMatched ? 'true' : 'false'}
                  >
                    <div className="reader-glossary-top">
                      <div className="reader-glossary-terms">
                        <span className="reader-glossary-raw">{term.rawTerm}</span>
                        <span className="reader-glossary-arrow" aria-hidden="true">
                          →
                        </span>
                        <strong className="reader-glossary-trans">
                          {term.translatedTerm}
                        </strong>
                      </div>
                      <div className="reader-glossary-badges">
                        {isMatched && (
                          <span className="reader-glossary-match-tag">
                            Khớp khung
                          </span>
                        )}
                        {term.locked && (
                          <Lock
                            size={12}
                            className="reader-glossary-lock"
                            aria-label="Thuật ngữ khóa cố định"
                          />
                        )}
                      </div>
                    </div>

                    <div className="reader-glossary-sub">
                      <span className="reader-glossary-pronoun">
                        {term.pronounPair}
                      </span>
                      <button
                        type="button"
                        className="reader-glossary-insert"
                        onClick={() => handleInsertGlossaryTerm(term)}
                      >
                        Chèn
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        {inspectorOpen && (
          <div
            className="reader-inspector-backdrop"
            onClick={() => setInspectorOpen(false)}
            aria-hidden="true"
          />
        )}
      </div>
      </div>
    </section>
  );
}

export default ReaderStudioView;
