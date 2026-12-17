import React, { useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  FastForward,
  Globe,
  Link2,
  Plus,
  Radio,
  Server,
  ShieldCheck,
} from 'lucide-react';
import type {
  CrawlQueueJob,
  PipelineStageId,
  SourceConnector,
  SourceOrigin,
  TargetLanguage,
} from '../types/comic';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';

export interface SourcesQueueViewProps {
  connectors: SourceConnector[];
  queue: CrawlQueueJob[];
  onEnqueueUrl: (url: string, targetLang: TargetLanguage) => void;
  onAdvanceQueue: () => void;
  onOpenReader: () => void;
}

const STAGE_STEPS: {
  id: PipelineStageId;
  shortLabel: string;
  detailLabel: string;
}[] = [
  {
    id: 'fetch_raw',
    shortLabel: '01 · Tải Raw',
    detailLabel: 'Đang tải luồng ảnh gốc',
  },
  {
    id: 'detect_bubbles',
    shortLabel: '02 · YOLOv9',
    detailLabel: 'Tách tọa độ khung thoại',
  },
  {
    id: 'vision_ocr',
    shortLabel: '03 · Vision OCR',
    detailLabel: 'Trích xuất chữ CJK',
  },
  {
    id: 'llm_translate',
    shortLabel: '04 · Dịch AI',
    detailLabel: 'Đồng bộ từ điển xưng hô',
  },
  {
    id: 'inpaint_done',
    shortLabel: '05 · Inpaint',
    detailLabel: 'Hoàn tất xóa chữ & dàn trang',
  },
];

type QueueFilter = 'all' | 'processing' | 'done';

export function SourcesQueueView({
  connectors,
  queue,
  onEnqueueUrl,
  onAdvanceQueue,
  onOpenReader,
}: SourcesQueueViewProps) {
  const [urlInput, setUrlInput] = useState<string>(
    connectors[0]?.sampleUrl ?? 'https://rawkuma.net/manga/kurogane-no-ame/chapter-49/'
  );
  const [selectedLang, setSelectedLang] = useState<TargetLanguage>('vi');
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');
  const [originFilter, setOriginFilter] = useState<SourceOrigin | 'ALL'>('ALL');
  const urlInputRef = useRef<HTMLInputElement>(null);

  const onlineConnectorsCount = connectors.filter((c) => c.status === 'online').length;
  const avgLatencyMs =
    connectors.length > 0
      ? Math.round(
          connectors.reduce((sum, item) => sum + item.latencyMs, 0) / connectors.length
        )
      : 0;

  const readyJobsCount = queue.filter((j) => j.stage === 'inpaint_done').length;
  const pendingJobsCount = queue.length - readyJobsCount;

  const filteredQueue = queue.filter((job) => {
    if (queueFilter === 'done') return job.stage === 'inpaint_done';
    if (queueFilter === 'processing') return job.stage !== 'inpaint_done';
    return true;
  });

  const filteredConnectors =
    originFilter === 'ALL'
      ? connectors
      : connectors.filter((item) => item.origin === originFilter);

  const handleEnqueueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    const normalizedUrl = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    onEnqueueUrl(normalizedUrl, selectedLang);
    setUrlInput('');
  };

  const handlePasteSampleUrl = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    onEnqueueUrl(sampleUrl, selectedLang);
    urlInputRef.current?.focus();
  };

  return (
    <div className="sources-view">
      {/* ====================================================================
          WORKSPACE HEADER & URL BATCH IMPORTER BAR
         ==================================================================== */}
      <section className="workspace-hero-section">
        <div className="wrap">
          <div className="workspace-header">
            <div className="workspace-title-block">
              <h1 className="workspace-title">Nguồn Ngoại &amp; Hàng Đợi Trích Xuất</h1>
              <p className="workspace-sub">
                Kết nối trực tiếp máy chủ truyện Raw Nhật, Hàn, Trung qua tầng giải mã Referer,
                theo dõi tiến trình AI OCR 5 bước và dịch sẵn hàng loạt chương trước khi đọc.
              </p>
            </div>

            <div className="workspace-metrics" aria-label="Thông số hệ thống kết nối nguồn ngoại">
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">
                  {onlineConnectorsCount}/{connectors.length}
                </span>
                <span className="workspace-metric-label">Cổng trực tuyến</span>
              </div>
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">{avgLatencyMs} ms</span>
                <span className="workspace-metric-label">Độ trễ proxy TB</span>
              </div>
              <div className="workspace-metric-card">
                <span className="workspace-metric-val mono-num">
                  {readyJobsCount}/{queue.length}
                </span>
                <span className="workspace-metric-label">Chương hoàn tất</span>
              </div>
            </div>
          </div>

          <form className="batch-importer-card" onSubmit={handleEnqueueSubmit}>
            <div className="batch-importer-top">
              <label htmlFor="batch-foreign-url-input" className="extractor-label">
                Đường dẫn chương hoặc bộ truyện Raw quốc tế
              </label>
              <span className="batch-importer-hint mono-num">
                Tự vượt chặn Hotlink · WEBP / AVIF / Tile Canvas
              </span>
            </div>

            <div className="batch-importer-controls">
              <div className="extractor-url-field batch-url-field">
                <Link2 size={16} className="extractor-url-icon" />
                <input
                  ref={urlInputRef}
                  id="batch-foreign-url-input"
                  type="text"
                  inputMode="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://rawkuma.net/manga/... hoặc comic.naver.com/webtoon/..."
                  className="extractor-input mono-num"
                />
              </div>

              <select
                aria-label="Ngôn ngữ đích cho tiến trình dịch"
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value as TargetLanguage)}
                className="extractor-lang-select batch-lang-select"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    Dịch sang: {opt.shortCode} · {opt.label}
                  </option>
                ))}
              </select>

              <button type="submit" className="btn-primary">
                <Plus size={16} />
                <span>Đưa vào hàng đợi dịch</span>
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={onAdvanceQueue}
                disabled={pendingJobsCount === 0}
              >
                <FastForward size={15} />
                <span>Chạy thử tiến trình AI</span>
                {pendingJobsCount > 0 && (
                  <span className="inline-count-pill mono-num">{pendingJobsCount}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ====================================================================
          LIVE CRAWL & TRANSLATION QUEUE
         ==================================================================== */}
      <section className="sources-section" aria-labelledby="crawl-queue-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="crawl-queue-heading" className="section-title">
                Hàng đợi tải trang &amp; xử lý Inpainting trực tiếp
              </h2>
              <p className="section-sub">
                Bấm &ldquo;Chạy thử tiến trình AI&rdquo; để mô phỏng luồng đẩy chương qua 5 chặng
                tách khung thoại, OCR và xóa chữ gốc trên nền tranh.
              </p>
            </div>

            <div className="filter-pill-row" role="group" aria-label="Lọc trạng thái hàng đợi">
              <button
                type="button"
                className="filter-pill"
                data-active={queueFilter === 'all'}
                onClick={() => setQueueFilter('all')}
              >
                Tất cả (<span className="mono-num">{queue.length}</span>)
              </button>
              <button
                type="button"
                className="filter-pill"
                data-active={queueFilter === 'processing'}
                onClick={() => setQueueFilter('processing')}
              >
                Đang xử lý (<span className="mono-num">{pendingJobsCount}</span>)
              </button>
              <button
                type="button"
                className="filter-pill"
                data-active={queueFilter === 'done'}
                onClick={() => setQueueFilter('done')}
              >
                Hoàn tất (<span className="mono-num">{readyJobsCount}</span>)
              </button>
            </div>
          </div>

          {filteredQueue.length === 0 ? (
            <div className="empty-state-panel">
              <p className="empty-state-title">Chưa có chương nào ở bộ lọc hiện tại</p>
              <p className="empty-state-desc">
                Dán một đường dẫn chương Raw ở thanh nhập phía trên hoặc bấm &ldquo;Dán URL
                mẫu&rdquo; từ danh mục nguồn kết nối bên dưới.
              </p>
            </div>
          ) : (
            <div className="queue-list">
              {filteredQueue.map((job) => {
                const stageIndex = STAGE_STEPS.findIndex((s) => s.id === job.stage);
                const resolvedStageIndex = stageIndex === -1 ? 0 : stageIndex;
                const isDone = job.stage === 'inpaint_done';
                const originInfo = ORIGIN_META[job.origin];
                const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === job.targetLang);

                return (
                  <article
                    key={job.id}
                    className="queue-item-card"
                    data-done={isDone ? 'true' : 'false'}
                  >
                    <div className="queue-item-top">
                      <div className="queue-item-identity">
                        <span className="origin-badge" data-origin={job.origin}>
                          {originInfo.shortLabel}
                        </span>
                        <h3 className="queue-series-title">{job.seriesTitle}</h3>
                        <span className="queue-chapter-tag">{job.chapterLabel}</span>
                      </div>

                      <div className="queue-item-badges">
                        <span className="queue-lang-badge mono-num">
                          Đích:{' '}
                          {langMeta
                            ? `${langMeta.shortCode} · ${langMeta.label}`
                            : job.targetLang.toUpperCase()}
                        </span>
                        <span
                          className="queue-stage-pill"
                          data-state={isDone ? 'ready' : 'processing'}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : <Activity size={13} />}
                          <span>{STAGE_STEPS[resolvedStageIndex].detailLabel}</span>
                        </span>
                      </div>
                    </div>

                    <div className="queue-url-row">
                      <Globe size={13} className="queue-url-icon" />
                      <span className="queue-url-text mono-num" title={job.url}>
                        {job.url}
                      </span>
                    </div>

                    <div className="queue-progress-row">
                      <div className="queue-progress-col">
                        <div
                          className="stage-segments"
                          role="progressbar"
                          aria-valuenow={job.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Tiến trình dịch ${job.seriesTitle}: ${job.pagesDone} trên ${job.pagesTotal} trang`}
                        >
                          {STAGE_STEPS.map((step, idx) => {
                            const segmentState =
                              isDone || idx < resolvedStageIndex
                                ? 'completed'
                                : idx === resolvedStageIndex
                                  ? 'current'
                                  : 'upcoming';

                            return (
                              <div
                                key={step.id}
                                className="stage-segment"
                                data-status={segmentState}
                              >
                                <div className="stage-segment-bar" />
                                <span className="stage-segment-label mono-num">
                                  {step.shortLabel}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="queue-progress-stats mono-num">
                          <span>
                            Tiến độ trang:{' '}
                            <strong>
                              {job.pagesDone}/{job.pagesTotal}
                            </strong>{' '}
                            trang
                          </span>
                          <span>{job.progress}%</span>
                        </div>
                      </div>

                      <div className="queue-action-col">
                        {isDone ? (
                          <button
                            type="button"
                            className="btn-primary btn-compact"
                            onClick={onOpenReader}
                          >
                            <BookOpen size={14} />
                            <span>Đọc ngay</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary btn-compact"
                            onClick={onAdvanceQueue}
                          >
                            <Clock size={14} />
                            <span>Chuyển chặng kế</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SUPPORTED FOREIGN CONNECTORS CATALOG
         ==================================================================== */}
      <section className="sources-section" aria-labelledby="connectors-catalog-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="connectors-catalog-heading" className="section-title">
                Danh mục bộ kết nối nguồn truyện quốc tế
              </h2>
              <p className="section-sub">
                Cấu hình proxy chuyên biệt cho từng nền tảng phát hành Manga, Webtoon và Manhua,
                tự giải mã ảnh cắt mảnh và vượt kiểm tra Referer.
              </p>
            </div>

            <div className="filter-pill-row" role="group" aria-label="Lọc bộ kết nối theo khu vực">
              <button
                type="button"
                className="filter-pill"
                data-active={originFilter === 'ALL'}
                onClick={() => setOriginFilter('ALL')}
              >
                Tất cả ({connectors.length})
              </button>
              <button
                type="button"
                className="filter-pill"
                data-active={originFilter === 'JP_RAW'}
                onClick={() => setOriginFilter('JP_RAW')}
              >
                Nhật Bản (JP)
              </button>
              <button
                type="button"
                className="filter-pill"
                data-active={originFilter === 'KR_WEBTOON'}
                onClick={() => setOriginFilter('KR_WEBTOON')}
              >
                Hàn Quốc (KR)
              </button>
              <button
                type="button"
                className="filter-pill"
                data-active={originFilter === 'CN_MANHUA'}
                onClick={() => setOriginFilter('CN_MANHUA')}
              >
                Trung Quốc (CN)
              </button>
              {connectors.some((c) => c.origin === 'EN_COMIC') && (
                <button
                  type="button"
                  className="filter-pill"
                  data-active={originFilter === 'EN_COMIC'}
                  onClick={() => setOriginFilter('EN_COMIC')}
                >
                  Âu - Mỹ (EN)
                </button>
              )}
            </div>
          </div>

          <div className="connectors-grid">
            {filteredConnectors.map((connector) => {
              const originInfo = ORIGIN_META[connector.origin];
              const isOnline = connector.status === 'online';

              return (
                <article
                  key={connector.id}
                  className="connector-card"
                  data-status={connector.status}
                >
                  <div className="connector-card-head">
                    <div className="connector-identity">
                      <div className="connector-title-line">
                        <Server size={15} className="connector-icon" />
                        <h3 className="connector-name">{connector.name}</h3>
                      </div>
                      <span className="connector-domain mono-num">{connector.domain}</span>
                    </div>

                    <span
                      className="connector-status-pill"
                      data-status={connector.status}
                    >
                      <Radio size={12} />
                      <span>{isOnline ? 'Online' : 'Degraded'}</span>
                    </span>
                  </div>

                  <div className="connector-specs">
                    <div className="connector-spec-item">
                      <span className="connector-spec-label">Khu vực máy chủ</span>
                      <div className="connector-spec-value">
                        <span className="origin-badge" data-origin={connector.origin}>
                          {originInfo.shortLabel}
                        </span>
                        <span>{connector.regionLabel}</span>
                      </div>
                    </div>

                    <div className="connector-spec-item">
                      <span className="connector-spec-label">Độ trễ phản hồi</span>
                      <span
                        className="connector-spec-value connector-latency mono-num"
                        data-degraded={!isOnline ? 'true' : 'false'}
                      >
                        {connector.latencyMs} ms
                      </span>
                    </div>

                    <div className="connector-spec-item connector-spec-wide">
                      <span className="connector-spec-label">Cơ chế vượt chặn Anti-Hotlink</span>
                      <span className="connector-spec-value connector-bypass">
                        <ShieldCheck size={14} className="connector-shield-icon" />
                        <span>{connector.antiHotlinkBypass}</span>
                      </span>
                    </div>

                    <div className="connector-spec-item connector-spec-wide">
                      <span className="connector-spec-label">Định dạng ảnh hỗ trợ</span>
                      <div className="format-chip-row">
                        {connector.supportedFormats.map((format) => (
                          <span key={format} className="format-chip mono-num">
                            {format}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="connector-card-foot">
                    <span
                      className="connector-sample-url mono-num"
                      title={connector.sampleUrl}
                    >
                      {connector.sampleUrl}
                    </span>

                    <button
                      type="button"
                      className="btn-secondary btn-compact"
                      onClick={() => handlePasteSampleUrl(connector.sampleUrl)}
                    >
                      <Copy size={13} />
                      <span>Dán URL mẫu</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
