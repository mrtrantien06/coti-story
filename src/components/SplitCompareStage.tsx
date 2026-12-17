import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  MoveHorizontal,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { ComicSceneSvg } from './ComicSceneSvg';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';
import type {
  ComicSeries,
  LanguageOption,
  SourceOrigin,
  TargetLanguage,
} from '../types/comic';

export interface SplitCompareStageProps {
  series: ComicSeries;
  targetLang: TargetLanguage;
  onTargetLangChange: (lang: TargetLanguage) => void;
  onOpenInReader: (seriesId: string) => void;
}

function clampSplit(value: number): number {
  return Math.min(95, Math.max(5, value));
}

function formatConfidence(value: number): string {
  const normalized = value <= 1 ? value * 100 : value;
  return `${normalized.toFixed(1)}%`;
}

function resolveOriginBadge(origin: SourceOrigin): { badge: string; label: string } {
  const fallback: Record<SourceOrigin, { badge: string; label: string }> = {
    JP_RAW: { badge: 'JP RAW', label: 'Manga Nhật' },
    KR_WEBTOON: { badge: 'KR TOON', label: 'Webtoon Hàn' },
    CN_MANHUA: { badge: 'CN MANHUA', label: 'Manhua Trung' },
    EN_COMIC: { badge: 'EN COMIC', label: 'Comic Anh/Mỹ' },
  };

  const entry = (ORIGIN_META as unknown as Record<string, unknown>)[origin];
  if (typeof entry === 'string') {
    return { badge: entry, label: entry };
  }
  if (entry && typeof entry === 'object') {
    const rec = entry as Record<string, unknown>;
    const badge =
      (typeof rec.shortLabel === 'string' && rec.shortLabel) ||
      (typeof rec.shortCode === 'string' && rec.shortCode) ||
      (typeof rec.badge === 'string' && rec.badge) ||
      (typeof rec.code === 'string' && rec.code) ||
      (typeof rec.label === 'string' && rec.label) ||
      fallback[origin].badge;
    const label =
      (typeof rec.label === 'string' && rec.label) ||
      (typeof rec.name === 'string' && rec.name) ||
      (typeof rec.regionLabel === 'string' && rec.regionLabel) ||
      badge;
    return { badge, label };
  }
  return fallback[origin];
}

export function SplitCompareStage({
  series,
  targetLang,
  onTargetLangChange,
  onOpenInReader,
}: SplitCompareStageProps) {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showXray, setShowXray] = useState<boolean>(false);
  const [pageIdx, setPageIdx] = useState<number>(0);
  const [isSwitching, setIsSwitching] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const prevLangRef = useRef<TargetLanguage>(targetLang);

  // Reset sample page index when active series changes
  useEffect(() => {
    setPageIdx(0);
  }, [series.id]);

  // 180ms blur crossfade mask when targetLang changes (Emil Kowalski rule)
  useEffect(() => {
    if (prevLangRef.current === targetLang) {
      return;
    }
    prevLangRef.current = targetLang;
    setIsSwitching(true);
    const timer = window.setTimeout(() => {
      setIsSwitching(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [targetLang]);

  const safePageIdx = pageIdx < series.pages.length ? pageIdx : 0;
  const activePage = series.pages[safePageIdx] ?? series.pages[0];

  const originInfo = useMemo(() => resolveOriginBadge(series.origin), [series.origin]);

  const activeLangOption = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((item: LanguageOption) => item.code === targetLang) ??
      LANGUAGE_OPTIONS[0],
    [targetLang],
  );

  const avgConfidenceLabel = useMemo(() => {
    if (!activePage || activePage.bubbles.length === 0) {
      return '99.4%';
    }
    const total = activePage.bubbles.reduce(
      (acc, bubble) =>
        acc + (bubble.ocrConfidence <= 1 ? bubble.ocrConfidence * 100 : bubble.ocrConfidence),
      0,
    );
    return `${(total / activePage.bubbles.length).toFixed(1)}%`;
  }, [activePage]);

  const latencySecondsLabel = useMemo(() => {
    if (activePage && activePage.inpaintLatencyMs > 0) {
      return `${(activePage.inpaintLatencyMs / 1000).toFixed(2)}s`;
    }
    return `${series.avgLatencySec.toFixed(2)}s`;
  }, [activePage, series.avgLatencySec]);

  const rawFileName = activePage
    ? `page_${String(activePage.pageNumber).padStart(2, '0')}.webp`
    : 'page_01.webp';

  const updateSplitFromClientX = (clientX: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nextPct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(clampSplit(nextPct));
  };

  const handleDividerPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }
    // Multi-touch guard: ignore secondary fingers while dragging
    if (activePointerIdRef.current !== null) {
      return;
    }
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleDividerPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }
    updateSplitFromClientX(e.clientX);
  };

  const finishPointerDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointerIdRef.current = null;
    setIsDragging(false);
  };

  const handleLostPointerCapture = () => {
    activePointerIdRef.current = null;
    setIsDragging(false);
  };

  const handleDividerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((prev) => clampSplit(prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((prev) => clampSplit(prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPct(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPct(95);
    }
  };

  if (!activePage) {
    return null;
  }

  return (
    <section
      className={`split-stage${isDragging ? ' is-dragging' : ''}`}
      data-dragging={isDragging ? 'true' : 'false'}
      data-xray={showXray ? 'true' : 'false'}
      aria-label={`So sánh trực tiếp Raw và bản dịch AI: ${series.viTitle}`}
    >
      {/* Compact Stage Header Bar */}
      <header className="split-header">
        <div className="split-header-meta">
          <span
            className="split-origin-badge origin-badge"
            data-origin={series.origin}
            title={originInfo.label}
          >
            {originInfo.badge}
          </span>
          <span className="split-telemetry mono-num">
            <span>RAW · {rawFileName}</span>
            <ArrowRight size={12} className="split-telemetry-arrow" aria-hidden="true" />
            <span className="split-telemetry-ready">
              AI INPAINT · {latencySecondsLabel}
            </span>
          </span>
        </div>

        <div className="split-header-controls">
          <div
            className="split-lang-group"
            role="group"
            aria-label="Chuyển ngôn ngữ bản dịch trực tiếp"
          >
            {LANGUAGE_OPTIONS.map((lang: LanguageOption) => {
              const isActive = lang.code === targetLang;
              return (
                <button
                  key={lang.code}
                  type="button"
                  className={`split-lang-pill${isActive ? ' is-active' : ''}`}
                  data-active={isActive ? 'true' : 'false'}
                  aria-pressed={isActive}
                  title={`${lang.label} (${lang.nativeName})`}
                  onClick={() => onTargetLangChange(lang.code)}
                >
                  {lang.shortCode}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`split-xray-btn${showXray ? ' is-active' : ''}`}
            data-active={showXray ? 'true' : 'false'}
            aria-pressed={showXray}
            onClick={() => setShowXray((prev) => !prev)}
            title="Bật/tắt khung nhận diện OCR YOLOv9"
          >
            <ScanSearch size={14} aria-hidden="true" />
            <span>X-Ray</span>
            <span className="split-xray-pct mono-num">{avgConfidenceLabel}</span>
          </button>

          <button
            type="button"
            className="split-open-btn btn-primary"
            onClick={() => onOpenInReader(series.id)}
          >
            <span>Mở trình đọc AI</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Interactive Split-Comparison Canvas */}
      <div ref={viewportRef} className="split-viewport">
        {/* Base Layer: Clean AI Inpainted + Target Language Typesetting */}
        <div
          className="split-layer split-layer--translated"
          data-switching={isSwitching ? 'true' : 'false'}
        >
          <ComicSceneSvg
            sceneId={activePage.sceneId}
            variant={activePage.variant}
            className="split-scene-svg"
            showRawSfx={false}
          />

          <div
            className="split-bubbles-layer split-bubbles-layer--translated"
            data-switching={isSwitching ? 'true' : 'false'}
          >
            {activePage.bubbles.map((bubble) => (
              <div
                key={`translated-${bubble.id}`}
                className={`split-bubble split-bubble--translated split-bubble--${bubble.shape}`}
                data-shape={bubble.shape}
                data-switching={isSwitching ? 'true' : 'false'}
                style={{
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: `${bubble.width}%`,
                  minHeight: `${bubble.height}%`,
                }}
              >
                <span className="split-bubble-text">
                  {bubble.translations[targetLang]}
                </span>
              </div>
            ))}
          </div>

          <div className="split-corner-badge split-corner-badge--ai">
            <Sparkles size={13} aria-hidden="true" />
            <span>
              AI INPAINT · {activeLangOption?.shortCode ?? targetLang.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Top Clipped Layer: Original Foreign Raw Artwork + Raw CJK Bubbles */}
        <div
          className="split-layer split-layer--raw"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          aria-hidden="true"
        >
          <ComicSceneSvg
            sceneId={activePage.sceneId}
            variant={activePage.variant}
            className="split-scene-svg"
            showRawSfx={true}
          />

          <div className="split-bubbles-layer split-bubbles-layer--raw">
            {activePage.bubbles.map((bubble) => (
              <div
                key={`raw-${bubble.id}`}
                className={`split-bubble split-bubble--raw split-bubble--${bubble.shape}${
                  bubble.verticalRaw ? ' split-bubble--vertical' : ''
                }`}
                data-shape={bubble.shape}
                data-vertical={bubble.verticalRaw ? 'true' : undefined}
                style={{
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: `${bubble.width}%`,
                  minHeight: `${bubble.height}%`,
                }}
              >
                <span className="split-bubble-text split-bubble-text--raw">
                  {bubble.rawText}
                </span>
              </div>
            ))}
          </div>

          <div className="split-corner-badge split-corner-badge--raw">
            <Layers size={13} aria-hidden="true" />
            <span>RAW GỐC · {originInfo.badge}</span>
          </div>
        </div>

        {/* Optional X-Ray Bounding Boxes Overlay */}
        {showXray && (
          <div className="split-xray-layer" aria-label="Lớp tọa độ nhận diện OCR">
            {activePage.bubbles.map((bubble, idx) => (
              <div
                key={`xray-${bubble.id}`}
                className="split-xray-box"
                style={{
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: `${bubble.width}%`,
                  minHeight: `${bubble.height}%`,
                }}
              >
                <span className="split-xray-tag mono-num">
                  #{idx + 1} {bubble.speaker} · {formatConfidence(bubble.ocrConfidence)}
                </span>
                <span className="split-xray-coords mono-num">
                  x:{Math.round(bubble.x)}% y:{Math.round(bubble.y)}%
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Accessible Pointer-Captured Vertical Divider */}
        <div
          className={`split-divider${isDragging ? ' is-dragging' : ''}`}
          style={{ left: `${splitPct}%` }}
          role="slider"
          tabIndex={0}
          aria-label="Kéo để so sánh trang Raw gốc và bản dịch AI"
          aria-valuemin={5}
          aria-valuemax={95}
          aria-valuenow={Math.round(splitPct)}
          aria-valuetext={`${Math.round(splitPct)}% Raw gốc, ${100 - Math.round(splitPct)}% bản dịch AI`}
          onPointerDown={handleDividerPointerDown}
          onPointerMove={handleDividerPointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onLostPointerCapture={handleLostPointerCapture}
          onKeyDown={handleDividerKeyDown}
        >
          <span className="split-divider-line" aria-hidden="true" />
          <span className="split-divider-handle" aria-hidden="true">
            <MoveHorizontal size={15} />
          </span>
          <span className="split-divider-readout mono-num" aria-hidden="true">
            {Math.round(splitPct)}%
          </span>
        </div>
      </div>

      {/* Stage Footer Telemetry & Sample Page Selector */}
      <footer className="split-footer">
        <div className="split-footer-series">
          <strong className="split-footer-title">{series.viTitle}</strong>
          <span className="split-footer-raw">{series.rawTitle}</span>
          <span className="split-footer-domain mono-num">{series.sourceDomain}</span>
        </div>

        <div className="split-footer-right">
          {series.pages.length > 1 && (
            <div
              className="split-page-pills"
              role="group"
              aria-label="Chọn trang mẫu để đối chiếu"
            >
              {series.pages.map((page, index) => {
                const isCurrent = index === safePageIdx;
                return (
                  <button
                    key={page.pageNumber}
                    type="button"
                    className={`split-page-pill mono-num${isCurrent ? ' is-active' : ''}`}
                    aria-pressed={isCurrent}
                    onClick={() => setPageIdx(index)}
                  >
                    P.{String(page.pageNumber).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          )}

          <span className="split-ratio-label mono-num">
            RAW {Math.round(splitPct)}% / AI {100 - Math.round(splitPct)}%
          </span>
        </div>
      </footer>
    </section>
  );
}

export default SplitCompareStage;
