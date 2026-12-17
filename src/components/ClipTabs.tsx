import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface ClipTabItem<T extends string> {
  id: T;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

interface ClipTabsProps<T extends string> {
  items: ClipTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  instant?: boolean;
}

/**
 * Emil Kowalski's Duplicated-Layer clip-path Tab Indicator — Editorial Print Edition:
 * Crisp 2px razor-cut indicator plate with hardware-composited clip-path sync.
 */
export function ClipTabs<T extends string>({
  items,
  activeId,
  onChange,
  ariaLabel,
  instant = false,
}: ClipTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [clipInset, setClipInset] = useState<string>('inset(3px 75% 3px 3px round 2px)');

  const updateClip = () => {
    const container = containerRef.current;
    const activeBtn = buttonRefs.current.get(activeId);
    if (!container || !activeBtn) return;

    const cWidth = container.offsetWidth;
    if (cWidth === 0) return;

    const left = activeBtn.offsetLeft;
    const right = cWidth - (left + activeBtn.offsetWidth);

    const leftPct = Math.max(0, (left / cWidth) * 100).toFixed(2);
    const rightPct = Math.max(0, (right / cWidth) * 100).toFixed(2);
    setClipInset(`inset(3px ${rightPct}% 3px ${leftPct}% round 2px)`);
  };

  useLayoutEffect(() => {
    updateClip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, items.length]);

  useEffect(() => {
    const onResize = () => updateClip();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  return (
    <div
      ref={containerRef}
      className="clip-tabs"
      role="tablist"
      aria-label={ariaLabel}
      data-instant={instant ? 'true' : 'false'}
    >
      <div className="clip-tabs-row">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) buttonRefs.current.set(item.id, el);
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              className="clip-tab-btn"
              onClick={() => onChange(item.id)}
            >
              {item.icon && <span className="clip-tab-icon">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="clip-tab-badge mono-num">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      <div
        className="clip-tabs-row clip-tabs-overlay"
        aria-hidden="true"
        style={{ clipPath: clipInset }}
      >
        {items.map((item) => (
          <div key={item.id} className="clip-tab-btn clip-tab-btn-active">
            {item.icon && <span className="clip-tab-icon">{item.icon}</span>}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className="clip-tab-badge clip-tab-badge-active mono-num">
                {item.badge}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
