import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Globe, Languages, Link2, Search, X } from 'lucide-react';
import type { AppView, ComicSeries, TargetLanguage } from '../types/comic';
import { LANGUAGE_OPTIONS, ORIGIN_META } from '../data/mockComics';

interface QuickJumpModalProps {
  open: boolean;
  onClose: () => void;
  allSeries: ComicSeries[];
  onSelectSeriesToRead: (seriesId: string) => void;
  onQuickExtractUrl: (url: string) => void;
  onNavigateView: (view: AppView) => void;
  targetLang: TargetLanguage;
  onChangeLang: (lang: TargetLanguage) => void;
}

/**
 * Raycast-inspired Instant Command Palette (Ctrl+K / Cmd+K).
 * Follows Emil Kowalski's hard rule #1:
 * High-frequency keyboard-initiated actions execute in 0ms (zero open/close animation).
 */
export function QuickJumpModal({
  open,
  onClose,
  allSeries,
  onSelectSeriesToRead,
  onQuickExtractUrl,
  onNavigateView,
  targetLang,
  onChangeLang,
}: QuickJumpModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  if (!open) return null;

  const trimmed = query.trim();
  const isUrlInput = /^https?:\/\//i.test(trimmed) || /\.(net|com|org|jp|kr|cn)\//i.test(trimmed);

  const filteredSeries = allSeries.filter((s) => {
    if (!trimmed) return true;
    const q = trimmed.toLowerCase();
    return (
      s.viTitle.toLowerCase().includes(q) ||
      s.romanizedTitle.toLowerCase().includes(q) ||
      s.rawTitle.toLowerCase().includes(q) ||
      s.sourceDomain.toLowerCase().includes(q)
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUrlInput) {
      onQuickExtractUrl(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      onClose();
      return;
    }
    if (filteredSeries.length > 0) {
      onSelectSeriesToRead(filteredSeries[0].id);
      onClose();
    }
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Lệnh nhanh & Dán URL truyện ngoại"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-panel">
        <form onSubmit={handleSubmit} className="cmd-input-row">
          {isUrlInput ? (
            <Link2 size={18} className="cmd-lead-icon cmd-lead-accent" />
          ) : (
            <Search size={18} className="cmd-lead-icon" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dán link chương Raw (rawkuma, naver, pixiv...) hoặc tìm tên truyện..."
            className="cmd-input"
            aria-label="Tìm truyện hoặc dán URL chương truyện ngoại"
          />
          <span className="kbd-chip mono-num">ESC</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Đóng bảng lệnh nhanh"
          >
            <X size={16} />
          </button>
        </form>

        <div className="cmd-body">
          {isUrlInput && (
            <div className="cmd-section">
              <div className="cmd-section-title">Trích xuất luồng ảnh ngoại tức thì</div>
              <button
                type="button"
                className="cmd-action-item cmd-action-highlight"
                onClick={() => {
                  onQuickExtractUrl(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
                  onClose();
                }}
              >
                <Globe size={16} />
                <div className="cmd-action-text">
                  <strong>Tải ảnh Raw & Dịch AI ngay:</strong>
                  <span className="mono-num">{trimmed}</span>
                </div>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          <div className="cmd-section">
            <div className="cmd-section-title">Mở nhanh trong Trình đọc AI</div>
            <div className="cmd-list">
              {filteredSeries.map((series) => (
                <button
                  key={series.id}
                  type="button"
                  className="cmd-action-item"
                  onClick={() => {
                    onSelectSeriesToRead(series.id);
                    onClose();
                  }}
                >
                  <BookOpen size={16} />
                  <div className="cmd-action-text">
                    <strong>{series.viTitle}</strong>
                    <span>
                      {series.rawTitle} · {ORIGIN_META[series.origin].shortLabel} ·{' '}
                      {series.sourceDomain}
                    </span>
                  </div>
                  <span className="mono-num cmd-meta-tag">
                    Ch.{series.totalChapters}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="cmd-section">
            <div className="cmd-section-title">Đổi nhanh ngôn ngữ đích AI</div>
            <div className="cmd-lang-grid">
              {LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className="cmd-lang-pill"
                  data-active={targetLang === lang.code}
                  onClick={() => {
                    onChangeLang(lang.code);
                    onClose();
                  }}
                >
                  <Languages size={14} />
                  <span>{lang.label}</span>
                  <span className="mono-num">{lang.shortCode}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="cmd-footer">
            <div className="cmd-nav-shortcuts">
              <button
                type="button"
                className="cmd-footer-link"
                onClick={() => {
                  onNavigateView('sources');
                  onClose();
                }}
              >
                Quản lý nguồn ngoại
              </button>
              <button
                type="button"
                className="cmd-footer-link"
                onClick={() => {
                  onNavigateView('glossary');
                  onClose();
                }}
              >
                Từ điển xưng hô AI
              </button>
            </div>
            <span className="cmd-hint mono-num">0ms Keyboard Response</span>
          </div>
        </div>
      </div>
    </div>
  );
}
