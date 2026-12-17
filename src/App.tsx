import { useCallback, useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  Globe,
  Languages,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type {
  AppView,
  CrawlQueueJob,
  GlossaryTerm,
  PipelineStageId,
  ReaderOverlayMode,
  TargetLanguage,
  ToastNotice,
} from './types/comic';
import {
  COMIC_SERIES,
  INITIAL_CRAWL_QUEUE,
  INITIAL_GLOSSARY_TERMS,
  LANGUAGE_OPTIONS,
  SOURCE_CONNECTORS,
} from './data/mockComics';
import { ClipTabs, type ClipTabItem } from './components/ClipTabs';
import { QuickJumpModal } from './components/QuickJumpModal';
import { DiscoverHubView } from './views/DiscoverHubView';
import { ReaderStudioView } from './views/ReaderStudioView';
import { SourcesQueueView } from './views/SourcesQueueView';
import { GlossaryStudioView } from './views/GlossaryStudioView';

const PIPELINE_ORDER: PipelineStageId[] = [
  'fetch_raw',
  'detect_bubbles',
  'vision_ocr',
  'llm_translate',
  'inpaint_done',
];

export function App() {
  const [activeView, setActiveView] = useState<AppView>('discover');
  const [navInstant, setNavInstant] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'paper'>('dark');

  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(COMIC_SERIES[0].id);
  const [targetLang, setTargetLang] = useState<TargetLanguage>('vi');
  const [overlayMode, setOverlayMode] = useState<ReaderOverlayMode>('inpaint');

  const [crawlQueue, setCrawlQueue] = useState<CrawlQueueJob[]>(INITIAL_CRAWL_QUEUE);
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>(INITIAL_GLOSSARY_TERMS);

  const [cmdOpen, setCmdOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const activeSeries =
    COMIC_SERIES.find((item) => item.id === selectedSeriesId) ?? COMIC_SERIES[0];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0C0D0E' : '#F4F0E6');
    }
  }, [theme]);

  const pushToast = useCallback(
    (title: string, detail: string, tone: 'default' | 'success' | 'warning' = 'default') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  // Global keyboard shortcuts — 0ms instant response per Emil Kowalski's hard rule
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape' && cmdOpen) {
        e.preventDefault();
        setCmdOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isEditable || cmdOpen || e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (activeView === 'reader') {
        if (key === 'r') {
          e.preventDefault();
          setOverlayMode((prev) => (prev === 'raw' ? 'inpaint' : 'raw'));
        } else if (key === 'b') {
          e.preventDefault();
          setOverlayMode((prev) => (prev === 'xray' ? 'inpaint' : 'xray'));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, cmdOpen]);

  const handleOpenReader = (seriesId?: string) => {
    if (seriesId) {
      setSelectedSeriesId(seriesId);
    }
    setNavInstant(false);
    setActiveView('reader');
    window.scrollTo({ top: 0 });
  };

  const inferOriginFromUrl = (url: string) => {
    const lower = url.toLowerCase();
    if (lower.includes('naver') || lower.includes('kakao') || lower.includes('.kr')) {
      return { origin: 'KR_WEBTOON' as const, matchSeriesId: 'simyeon-ui-mun' };
    }
    if (lower.includes('baozi') || lower.includes('qq.com') || lower.includes('kuaikan')) {
      return { origin: 'CN_MANHUA' as const, matchSeriesId: 'cuu-tieu-thien-co' };
    }
    if (lower.includes('pixiv')) {
      return { origin: 'JP_RAW' as const, matchSeriesId: 'zero-frame-2099' };
    }
    return { origin: 'JP_RAW' as const, matchSeriesId: 'kurogane-no-ame' };
  };

  const handleExtractForeignUrl = (url: string, lang: TargetLanguage) => {
    const { origin, matchSeriesId } = inferOriginFromUrl(url);
    const matched = COMIC_SERIES.find((s) => s.id === matchSeriesId) ?? COMIC_SERIES[0];

    const newJob: CrawlQueueJob = {
      id: `job-${Date.now()}`,
      url,
      seriesTitle: matched.viTitle,
      chapterLabel: `Chương Raw mới (${matched.sourceDomain})`,
      origin,
      targetLang: lang,
      stage: 'inpaint_done',
      progress: 100,
      pagesDone: 18,
      pagesTotal: 18,
    };

    setCrawlQueue((prev) => [newJob, ...prev]);
    setSelectedSeriesId(matched.id);
    setTargetLang(lang);
    setOverlayMode('inpaint');
    setActiveView('reader');
    window.scrollTo({ top: 0 });

    const langLabel = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.label ?? lang;
    pushToast(
      'Đã tải luồng ảnh Raw & dàn trang AI',
      `${matched.viTitle} · 18 trang đã dịch sang ${langLabel}`,
      'success'
    );
  };

  const handleEnqueueUrl = (url: string, lang: TargetLanguage) => {
    const { origin, matchSeriesId } = inferOriginFromUrl(url);
    const matched = COMIC_SERIES.find((s) => s.id === matchSeriesId) ?? COMIC_SERIES[0];

    const newJob: CrawlQueueJob = {
      id: `job-${Date.now()}`,
      url,
      seriesTitle: matched.viTitle,
      chapterLabel: 'Chương trích xuất từ URL',
      origin,
      targetLang: lang,
      stage: 'fetch_raw',
      progress: 22,
      pagesDone: 4,
      pagesTotal: 18,
    };

    setCrawlQueue((prev) => [newJob, ...prev]);
    pushToast('Đã đưa URL ngoại vào hàng đợi', url, 'default');
  };

  const handleAdvanceQueue = () => {
    setCrawlQueue((prev) =>
      prev.map((job) => {
        const idx = PIPELINE_ORDER.indexOf(job.stage);
        if (idx >= PIPELINE_ORDER.length - 1) return job;
        const nextStage = PIPELINE_ORDER[idx + 1];
        const nextProgress = Math.min(100, ((idx + 2) / PIPELINE_ORDER.length) * 100);
        const nextPages = Math.round((nextProgress / 100) * job.pagesTotal);
        return {
          ...job,
          stage: nextStage,
          progress: Math.round(nextProgress),
          pagesDone: nextPages,
        };
      })
    );
    pushToast(
      'Đã cập nhật tiến trình Pipeline AI',
      'Các chương trong hàng đợi đã chuyển sang bước xử lý kế tiếp.',
      'success'
    );
  };

  const handleAddGlossaryTerm = (termInput: Omit<GlossaryTerm, 'id'>) => {
    const created: GlossaryTerm = {
      ...termInput,
      id: `term-${Date.now()}`,
    };
    setGlossaryTerms((prev) => [created, ...prev]);
    pushToast(
      'Đã lưu quy tắc từ điển ngữ cảnh',
      `${termInput.rawTerm} → ${termInput.translatedTerm}`,
      'success'
    );
  };

  const handleToggleGlossaryLock = (id: string) => {
    setGlossaryTerms((prev) =>
      prev.map((t) => (t.id === id ? { ...t, locked: !t.locked } : t))
    );
  };

  const handleDeleteGlossaryTerm = (id: string) => {
    setGlossaryTerms((prev) => prev.filter((t) => t.id !== id));
    pushToast('Đã xóa mục từ điển', 'Quy tắc xưng hô đã được gỡ khỏi bộ nhớ.', 'default');
  };

  const navItems: ClipTabItem<AppView>[] = [
    { id: 'discover', label: 'Khám phá & URL', icon: <Compass size={15} /> },
    { id: 'reader', label: 'Trình đọc AI', icon: <BookOpen size={15} /> },
    {
      id: 'sources',
      label: 'Nguồn ngoại',
      badge: crawlQueue.length,
      icon: <Globe size={15} />,
    },
    {
      id: 'glossary',
      label: 'Từ điển xưng hô',
      badge: glossaryTerms.length,
      icon: <BookMarked size={15} />,
    },
  ];

  return (
    <div className="app-shell">
      {/* Persistent Top Navigation Shell */}
      <header className="topbar">
        <div className="wrap topbar-inner">
          <div className="brand-cluster">
            <button
              type="button"
              className="brand-btn"
              onClick={() => {
                setNavInstant(false);
                setActiveView('discover');
              }}
              aria-label="Về trang chủ KOMA Studio"
            >
              <span className="brand-stamp" aria-hidden="true">
                枠
              </span>
              <span className="brand-text">
                <strong>KOMA</strong>
                <span className="brand-sub">OPTICAL RAW PRESS</span>
              </span>
            </button>
          </div>

          <nav className="topbar-nav" aria-label="Điều hướng bề mặt chính">
            <ClipTabs
              items={navItems}
              activeId={activeView}
              onChange={(nextView) => {
                setNavInstant(false);
                setActiveView(nextView);
                window.scrollTo({ top: 0 });
              }}
              ariaLabel="Các phân hệ KOMA Studio"
              instant={navInstant}
            />
          </nav>

          <div className="topbar-actions">
            {/* Global Target Language Quick Selector */}
            <div className="topbar-lang-wrap">
              <Languages size={14} className="topbar-lang-icon" />
              <select
                id="global-target-lang"
                name="globalTargetLang"
                aria-label="Ngôn ngữ dịch toàn cục"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value as TargetLanguage)}
                className="topbar-lang-select"
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.shortCode} · {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Instant Command Palette Trigger */}
            <button
              type="button"
              className="cmd-trigger-btn"
              onClick={() => setCmdOpen(true)}
              aria-label="Mở tìm kiếm nhanh và dán link Raw (Ctrl+K)"
            >
              <Search size={14} />
              <span className="cmd-trigger-label">Dán URL...</span>
              <kbd className="kbd-chip mono-num">Ctrl K</kbd>
            </button>

            {/* Darkroom Ink / Archival Paper Theme Switch */}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'paper' : 'dark'))}
              aria-label={
                theme === 'dark'
                  ? 'Chuyển sang giao diện Giấy sáng (Archival Paper)'
                  : 'Chuyển sang giao diện Phòng tối (Darkroom Ink)'
              }
              title={theme === 'dark' ? 'Chế độ Giấy sáng' : 'Chế độ Phòng tối'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main id="main-workspace" className="main-workspace">
        {activeView === 'discover' && (
          <DiscoverHubView
            allSeries={COMIC_SERIES}
            featuredSeries={activeSeries}
            onSelectFeatured={setSelectedSeriesId}
            onOpenReader={handleOpenReader}
            onExtractForeignUrl={handleExtractForeignUrl}
            targetLang={targetLang}
            onTargetLangChange={setTargetLang}
            connectors={SOURCE_CONNECTORS}
            onGoToSources={() => setActiveView('sources')}
            onGoToGlossary={() => setActiveView('glossary')}
          />
        )}

        {activeView === 'reader' && (
          <ReaderStudioView
            allSeries={COMIC_SERIES}
            activeSeries={activeSeries}
            onSelectSeries={setSelectedSeriesId}
            targetLang={targetLang}
            onTargetLangChange={setTargetLang}
            overlayMode={overlayMode}
            onOverlayModeChange={setOverlayMode}
            glossaryTerms={glossaryTerms}
            onNotify={pushToast}
          />
        )}

        {activeView === 'sources' && (
          <SourcesQueueView
            connectors={SOURCE_CONNECTORS}
            queue={crawlQueue}
            onEnqueueUrl={handleEnqueueUrl}
            onAdvanceQueue={handleAdvanceQueue}
            onOpenReader={() => handleOpenReader(activeSeries.id)}
          />
        )}

        {activeView === 'glossary' && (
          <GlossaryStudioView
            allSeries={COMIC_SERIES}
            terms={glossaryTerms}
            onAddTerm={handleAddGlossaryTerm}
            onToggleLock={handleToggleGlossaryLock}
            onDeleteTerm={handleDeleteGlossaryTerm}
          />
        )}
      </main>

      {/* Clean Single-Line Editorial Footer (Taste-Skill Rule) */}
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div className="footer-brand-line">
            <span className="brand-stamp brand-stamp-sm" aria-hidden="true">
              枠
            </span>
            <span>
              <strong>KOMA Studio</strong> — Khung giao diện đọc truyện nguồn ngoại & AI Vision
              Inpainting đa ngôn ngữ (v0.1 UI Skeleton).
            </span>
          </div>
          <div className="footer-links-line mono-num">
            <span>OCR: YOLOv9 + Vision v3</span>
            <span>·</span>
            <span>Inpaint: LaMa Seam-Free</span>
            <span>·</span>
            <span>Phím tắt: Ctrl+K · R · B</span>
          </div>
        </div>
      </footer>

      {/* Raycast-Style 0ms Command Palette */}
      <QuickJumpModal
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        allSeries={COMIC_SERIES}
        onSelectSeriesToRead={(seriesId) => handleOpenReader(seriesId)}
        onQuickExtractUrl={(url) => handleExtractForeignUrl(url, targetLang)}
        onNavigateView={(view) => {
          setNavInstant(true);
          setActiveView(view);
        }}
        targetLang={targetLang}
        onChangeLang={setTargetLang}
      />

      {/* Sonner-Style Interruptible Toast Region */}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item" data-tone={toast.tone}>
            <div className="toast-content">
              <strong className="toast-title">{toast.title}</strong>
              <span className="toast-detail">{toast.detail}</span>
            </div>
            <button
              type="button"
              className="toast-close"
              aria-label="Đóng thông báo"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== toast.id))
              }
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
