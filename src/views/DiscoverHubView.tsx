import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Link2 } from 'lucide-react';
import type {
  ComicSeries,
  SourceConnector,
  SourceOrigin,
  TargetLanguage,
} from '../types/comic';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';
import { ComicSceneSvg } from '../components/ComicSceneSvg';
import { SplitCompareStage } from '../components/SplitCompareStage';
import { PipelineDiagramCard } from '../components/PipelineDiagramCard';

interface DiscoverHubViewProps {
  allSeries: ComicSeries[];
  featuredSeries: ComicSeries;
  onSelectFeatured: (seriesId: string) => void;
  onOpenReader: (seriesId: string) => void;
  onExtractForeignUrl: (url: string, lang: TargetLanguage) => void;
  targetLang: TargetLanguage;
  onTargetLangChange: (lang: TargetLanguage) => void;
  connectors: SourceConnector[];
  onGoToSources: () => void;
  onGoToGlossary: () => void;
}

const SAMPLE_PRESET_URLS = [
  {
    code: '01',
    host: 'rawkuma.net/kurogane-48',
    url: 'https://rawkuma.net/manga/kurogane-no-ame/chapter-48/',
  },
  {
    code: '02',
    host: 'comic.naver.com/ep-112',
    url: 'https://comic.naver.com/webtoon/detail?titleId=819204&no=112',
  },
  {
    code: '03',
    host: 'baozimh.com/jiuxiao-96',
    url: 'https://www.baozimh.com/comic/chapter/jiuxiao-tianji/0_96.html',
  },
];

export function DiscoverHubView({
  allSeries,
  featuredSeries,
  onSelectFeatured,
  onOpenReader,
  onExtractForeignUrl,
  targetLang,
  onTargetLangChange,
  connectors,
  onGoToSources,
  onGoToGlossary,
}: DiscoverHubViewProps) {
  const [rawUrl, setRawUrl] = useState(SAMPLE_PRESET_URLS[0].url);
  const [originFilter, setOriginFilter] = useState<SourceOrigin | 'ALL'>('ALL');
  const [spotlightId, setSpotlightId] = useState<string>(allSeries[0].id);

  const filteredCatalog =
    originFilter === 'ALL'
      ? allSeries
      : allSeries.filter((item) => item.origin === originFilter);

  const spotlightSeries =
    filteredCatalog.find((s) => s.id === spotlightId) ??
    filteredCatalog[0] ??
    allSeries[0];

  const handleExtractSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawUrl.trim()) return;
    onExtractForeignUrl(rawUrl.trim(), targetLang);
  };

  return (
    <div className="discover-view">
      {/* ====================================================================
          FIRST VIEWPORT: ARCHITECTURAL RULED MONOGRAPH & OPTICAL SPLIT LENS
         ==================================================================== */}
      <section className="hero-monograph" data-enter="true">
        <div className="wrap">
          <div className="monograph-frame">
            {/* Optical Darkroom Corner Registration Marks (+) */}
            <span className="reg-mark reg-tl mono-num" aria-hidden="true">+</span>
            <span className="reg-mark reg-tr mono-num" aria-hidden="true">+</span>
            <span className="reg-mark reg-bl mono-num" aria-hidden="true">+</span>
            <span className="reg-mark reg-br mono-num" aria-hidden="true">+</span>

            {/* LEFT FOLIO COLUMN */}
            <div className="folio-col">
              <div className="folio-masthead mono-num">
                <span className="hanko-dot" aria-hidden="true" />
                <span>EDITION 01 // CROSS-BORDER RAW &amp; OPTICAL INPAINT PRESS</span>
              </div>

              <h1 className="editorial-headline">
                Đọc nguyên bản truyện ngoại.{' '}
                <span className="editorial-headline-muted">
                  Xóa chữ &amp; dàn trang AI trực tiếp trên từng thớ mực.
                </span>
              </h1>

              <p className="editorial-dek">
                Dán đường dẫn chương Raw từ Nhật Bản, Hàn Quốc hay Trung Quốc. KOMA tải luồng ảnh
                gốc qua tầng giải mã Referer, nhận diện khung thoại, tái tạo nền tranh bằng LaMa
                Inpainting và dàn bản dịch chuẩn đại từ xưng hô trong{' '}
                <strong className="mono-num">0.74s/trang</strong>.
              </p>

              {/* Single-Beam Precision Machined URL Command Rail */}
              <form className="command-rail-wrap" onSubmit={handleExtractSubmit}>
                <div className="command-rail">
                  <label htmlFor="foreign-url-input" className="sr-only">
                    Đường dẫn chương Raw nước ngoài
                  </label>
                  <div className="command-rail-input-cell">
                    <Link2 size={15} className="command-rail-icon" />
                    <input
                      id="foreign-url-input"
                      name="foreignUrl"
                      type="url"
                      required
                      value={rawUrl}
                      onChange={(e) => setRawUrl(e.target.value)}
                      placeholder="https://rawkuma.net/manga/... hoặc comic.naver.com/..."
                      className="command-rail-input mono-num"
                    />
                  </div>

                  <div className="command-rail-lang-cell">
                    <select
                      id="hero-target-lang"
                      name="heroTargetLang"
                      aria-label="Ngôn ngữ dịch đích"
                      value={targetLang}
                      onChange={(e) => onTargetLangChange(e.target.value as TargetLanguage)}
                      className="command-rail-select mono-num"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          ĐÍCH → {opt.shortCode} ({opt.label})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="command-rail-submit">
                    <span>DỊCH CHƯƠNG</span>
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div className="sample-links-bar mono-num" role="group" aria-label="URL nguồn mẫu">
                  <span className="sample-links-label">URL MẪU:</span>
                  {SAMPLE_PRESET_URLS.map((preset) => (
                    <button
                      key={preset.code}
                      type="button"
                      className="sample-link-btn"
                      data-selected={rawUrl === preset.url}
                      onClick={() => setRawUrl(preset.url)}
                    >
                      <span>{preset.code}/</span>
                      {preset.host}
                    </button>
                  ))}
                </div>
              </form>

              {/* Hairline-Ruled Print Colophon Spec Ledger (Zero rounded card boxes) */}
              <div className="colophon-ledger">
                <div className="colophon-cell">
                  <span className="colophon-num mono-num">0.74s</span>
                  <span className="colophon-caption">Tốc độ Inpaint / trang</span>
                </div>
                <div className="colophon-cell">
                  <span className="colophon-num mono-num">06 ĐÍCH</span>
                  <span className="colophon-caption">VI · EN · JA · KO · FR · ES</span>
                </div>
                <div className="colophon-cell">
                  <span className="colophon-num mono-num">{connectors.length} CỔNG RAW</span>
                  <span className="colophon-caption">Khóa đại từ 200+ chương</span>
                </div>
              </div>

              {/* Ruled Numbered Plate Switcher for the Live Optical Split Stage */}
              <div className="plate-selector">
                <div className="plate-selector-head mono-num">
                  <span>BẢN IN THỬ TRỰC TIẾP TRÊN BÀN QUANG HỌC</span>
                  <span>CHỌN ẤN PHẨM [01–04]</span>
                </div>
                <div className="plate-selector-list" role="tablist" aria-label="Chọn trang mẫu">
                  {allSeries.map((s, idx) => {
                    const active = s.id === featuredSeries.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className="plate-row-btn"
                        data-active={active}
                        onClick={() => onSelectFeatured(s.id)}
                      >
                        <span className="plate-idx mono-num">
                          0{idx + 1}
                        </span>
                        <span className="plate-cjk">{s.rawTitle}</span>
                        <span className="plate-vi">{s.viTitle}</span>
                        <span className="plate-host mono-num">{s.sourceDomain}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT OPTICAL DARKROOM SPLIT-LENS COLUMN */}
            <div className="lens-col">
              <SplitCompareStage
                series={featuredSeries}
                targetLang={targetLang}
                onTargetLangChange={onTargetLangChange}
                onOpenInReader={onOpenReader}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: CURATED EDITORIAL MONOGRAPH ARCHIVE (ASYMMETRIC SPREAD)
          Replaces generic 4-equal-card SaaS template with Featured Spread + Ledger
         ==================================================================== */}
      <section className="archive-section" aria-labelledby="archive-heading">
        <div className="wrap">
          <div className="editorial-section-bar">
            <div className="editorial-bar-left">
              <span className="bar-kanji" aria-hidden="true">書庫</span>
              <div>
                <h2 id="archive-heading" className="editorial-section-title">
                  Ấn phẩm kết nối trực tiếp từ máy chủ gốc quốc tế
                </h2>
                <p className="editorial-section-sub">
                  Chọn ấn phẩm trong danh mục lưu trữ để xem bản in mẫu hoặc mở thẳng vào phòng đọc
                  AI đa ngôn ngữ.
                </p>
              </div>
            </div>

            <div className="editorial-filter-tabs" role="group" aria-label="Lọc theo xuất xứ">
              {(
                [
                  { id: 'ALL', label: `TẤT CẢ [${allSeries.length}]` },
                  { id: 'JP_RAW', label: 'NHẬT BẢN · RAW' },
                  { id: 'KR_WEBTOON', label: 'HÀN QUỐC · TOON' },
                  { id: 'CN_MANHUA', label: 'TRUNG HOA · HUA' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="editorial-filter-btn mono-num"
                  data-active={originFilter === tab.id}
                  onClick={() => setOriginFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Asymmetric Editorial Spread: Left Monograph Showcase + Right Ruled Ledger */}
          <div className="archive-spread">
            {/* Left Featured Monograph Plate */}
            <article className="featured-monograph">
              <div
                className="featured-plate-wrap"
                onClick={() => onOpenReader(spotlightSeries.id)}
                role="button"
                tabIndex={0}
                aria-label={`Mở ${spotlightSeries.viTitle} trong trình đọc AI`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenReader(spotlightSeries.id);
                  }
                }}
              >
                <ComicSceneSvg
                  sceneId={spotlightSeries.coverSceneId}
                  variant={1}
                  showRawSfx={true}
                  preserveAspectRatio="xMidYMid slice"
                  className="featured-plate-svg"
                />
                <div className="featured-spine-kanji" aria-hidden="true">
                  {spotlightSeries.rawTitle}
                </div>
              </div>

              <div className="featured-details">
                <div className="featured-meta-top mono-num">
                  <span className="origin-badge" data-origin={spotlightSeries.origin}>
                    {ORIGIN_META[spotlightSeries.origin].shortLabel}
                  </span>
                  <span>{spotlightSeries.sourceDomain}</span>
                  <span>·</span>
                  <span>TÁC GIẢ: {spotlightSeries.author.toUpperCase()}</span>
                </div>

                <h3 className="featured-title">{spotlightSeries.viTitle}</h3>
                <div className="featured-roman mono-num">
                  {spotlightSeries.rawTitle} / {spotlightSeries.romanizedTitle}
                </div>

                <p className="featured-synopsis">{spotlightSeries.synopsis}</p>

                <div className="featured-chapters">
                  <div className="featured-chapters-head mono-num">
                    <span>DANH SÁCH CHƯƠNG RAW ĐÃ ĐỒNG BỘ</span>
                    <span>{spotlightSeries.glossaryCount} QUY TẮC XƯNG HÔ</span>
                  </div>
                  {spotlightSeries.chapters.slice(0, 3).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className="featured-chapter-row"
                      onClick={() => onOpenReader(spotlightSeries.id)}
                    >
                      <span className="mono-num featured-ch-num">CH.{ch.number}</span>
                      <span className="featured-ch-title">{ch.viTitle}</span>
                      <span className="mono-num featured-ch-pages">{ch.pageCount}P</span>
                      <ArrowUpRight size={14} />
                    </button>
                  ))}
                </div>

                <div className="featured-cta-row">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onOpenReader(spotlightSeries.id)}
                  >
                    <BookOpen size={15} />
                    <span>Mở bản dịch AI toàn trang</span>
                  </button>
                  <span className="featured-speed-note mono-num">
                    INPAINT TB: {spotlightSeries.avgLatencySec}s / TRANG
                  </span>
                </div>
              </div>
            </article>

            {/* Right Ruled Issue Roster */}
            <div className="archive-roster" role="list" aria-label="Danh mục ấn phẩm quốc tế">
              {filteredCatalog.map((series, index) => {
                const isSelected = series.id === spotlightSeries.id;
                const latestChapter = series.chapters[0];
                return (
                  <div
                    key={series.id}
                    role="listitem"
                    className="roster-row"
                    data-selected={isSelected}
                    onMouseEnter={() => setSpotlightId(series.id)}
                  >
                    <button
                      type="button"
                      className="roster-select-area"
                      onClick={() => setSpotlightId(series.id)}
                    >
                      <span className="roster-no mono-num">
                        0{index + 1}
                      </span>

                      <div className="roster-thumb-frame">
                        <ComicSceneSvg
                          sceneId={series.coverSceneId}
                          variant={1}
                          showRawSfx={false}
                          preserveAspectRatio="xMidYMid slice"
                          className="roster-thumb-svg"
                        />
                      </div>

                      <div className="roster-info">
                        <div className="roster-top-line">
                          <span className="roster-cjk">{series.rawTitle}</span>
                          <span className="origin-badge" data-origin={series.origin}>
                            {ORIGIN_META[series.origin].shortLabel}
                          </span>
                        </div>
                        <strong className="roster-vi-title">{series.viTitle}</strong>
                        <span className="roster-sub-meta mono-num">
                          {series.sourceDomain} · Ch.{latestChapter?.number ?? series.totalChapters}{' '}
                          · {series.genres.slice(0, 2).join(' / ')}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="roster-read-btn mono-num"
                      onClick={() => onOpenReader(series.id)}
                      aria-label={`Đọc ${series.viTitle}`}
                    >
                      <span>ĐỌC</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: OPTICAL PIPELINE & RULED ARCHITECTURAL SPECIFICATION LEDGER
          Replaces 3 stacked SaaS icon cards with a clean ruled 3-pillar print table
         ==================================================================== */}
      <section className="press-spec-section" aria-labelledby="arch-heading">
        <div className="wrap">
          <div className="editorial-section-bar">
            <div className="editorial-bar-left">
              <span className="bar-kanji" aria-hidden="true">機構</span>
              <div>
                <h2 id="arch-heading" className="editorial-section-title">
                  Cơ chế bóc tách khung thoại, tái tạo lưới mực và khóa ngữ cảnh AI
                </h2>
                <p className="editorial-section-sub">
                  Không đè hộp trắng thô thiển lên tranh gốc — KOMA hoàn trả nền vẽ screentone trước
                  khi sắp chữ bản dịch mới.
                </p>
              </div>
            </div>
          </div>

          <div className="press-spec-frame">
            <PipelineDiagramCard />

            <div className="pillars-ruled-grid">
              <div className="pillar-cell">
                <div className="pillar-index mono-num">
                  <span className="pillar-kanji">壱</span>
                  <span>01 // EDGE PROXY &amp; TILE STITCHER</span>
                </div>
                <h3 className="pillar-title">Vượt chặn Referer &amp; ghép mảnh Canvas</h3>
                <p className="pillar-desc">
                  Tự động cấp header hợp lệ và khôi phục thứ tự mảnh ảnh bị xáo trộn (scrambled
                  tiles) trên các cổng Webtoon/Manga quốc tế, đồng thời nạp trước chương kế tiếp.
                </p>
                <button type="button" className="editorial-link-btn" onClick={onGoToSources}>
                  <span>Mở quản lý nguồn &amp; hàng đợi</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <div className="pillar-cell">
                <div className="pillar-index mono-num">
                  <span className="pillar-kanji">弐</span>
                  <span>02 // PRONOUN &amp; LORE MEMORY</span>
                </div>
                <h3 className="pillar-title">Khóa cứng đại từ nhân xưng xuyên chương</h3>
                <p className="pillar-desc">
                  Chấm dứt cảnh chương trước xưng &ldquo;Sư huynh – Đệ&rdquo;, chương sau nhảy sang
                  &ldquo;Tôi – Bạn&rdquo;. Bộ nhớ từ điển ép LLM tuân thủ tuyệt đối phả hệ nhân vật.
                </p>
                <button type="button" className="editorial-link-btn" onClick={onGoToGlossary}>
                  <span>Cấu hình từ điển xưng hô</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <div className="pillar-cell">
                <div className="pillar-index mono-num">
                  <span className="pillar-kanji">参</span>
                  <span>03 // X-RAY &amp; BILINGUAL LENS</span>
                </div>
                <h3 className="pillar-title">Đối chiếu song ngữ 0ms cho người đọc sâu</h3>
                <p className="pillar-desc">
                  Nhấn phím <kbd className="kbd-inline mono-num">R</kbd> hoặc{' '}
                  <kbd className="kbd-inline mono-num">B</kbd> ngay trong phòng đọc để lật tức thì
                  giữa trang đã Inpaint sạch, nguyên bản Kanji/Hangul và tọa độ X-Ray OCR.
                </p>
                <button
                  type="button"
                  className="editorial-link-btn"
                  onClick={() => onOpenReader(featuredSeries.id)}
                >
                  <span>Bước vào phòng đọc AI</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
