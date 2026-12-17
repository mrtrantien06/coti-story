import { useEffect, useRef, useState } from 'react';
import { Cpu, Pause, Play } from 'lucide-react';

export interface PipelineDiagramCardProps {
  className?: string;
}

const WIRE_1_TO_2 = 'M 168 166 L 204 166';
const WIRE_2_TO_3A = 'M 370 166 C 398 166, 398 82, 428 82';
const WIRE_2_TO_3B = 'M 370 166 L 428 166';
const WIRE_2_TO_3C = 'M 370 166 C 398 166, 398 250, 428 250';
const WIRE_3A_TO_4 = 'M 666 82 C 696 82, 696 166, 724 166';
const WIRE_3B_TO_4 = 'M 666 166 L 724 166';
const WIRE_3C_TO_4 = 'M 666 250 C 696 250, 696 166, 724 166';
const WIRE_4_TO_5 = 'M 892 166 L 924 166';

export function PipelineDiagramCard({ className = '' }: PipelineDiagramCardProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isPaused, setIsPaused] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof svg.pauseAnimations !== 'function') return;
    if (isPaused) {
      svg.pauseAnimations();
    } else {
      svg.unpauseAnimations();
    }
  }, [isPaused]);

  return (
    <div
      className={`pipeline-card ${className}`.trim()}
      data-paused={isPaused ? 'true' : 'false'}
    >
      <div className="pipeline-toolbar">
        <div className="pipeline-status">
          <span
            className="pipeline-status-dot"
            data-running={!isPaused}
            aria-hidden="true"
          />
          <Cpu size={14} className="pipeline-status-icon" />
          <span className="pipeline-status-text">
            Sơ đồ xung xử lý song song 5 chặng
          </span>
          <span className="pipeline-cycle-chip mono-num">Chu kỳ 2.8s</span>
        </div>

        <div className="pipeline-controls">
          <span className="pipeline-latency-tag mono-num">0.74s/trang</span>
          <button
            type="button"
            className="btn-secondary btn-compact pipeline-pause-btn"
            aria-pressed={isPaused}
            aria-label={
              isPaused
                ? 'Tiếp tục phát chuyển động xung sơ đồ AI'
                : 'Tạm dừng chuyển động xung sơ đồ AI'
            }
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? <Play size={13} /> : <Pause size={13} />}
            <span>{isPaused ? 'Phát xung' : 'Tạm dừng'}</span>
          </button>
        </div>
      </div>

      <div className="pipeline-svg-viewport">
        <svg
          ref={svgRef}
          className="pipeline-svg"
          viewBox="0 0 1120 332"
          role="img"
          aria-label="Sơ đồ 5 bước xử lý truyện Raw ngoại: Nguồn Raw Ngoại qua Proxy Giải Mã, tách thành 3 Luồng Song Song gồm YOLOv9 Detect, Vision OCR và LaMa Inpaint, hợp nhất tại LLM + Từ Điển Xưng Hô và xuất ra Dàn Chữ Đích 6 ngôn ngữ trong 0.74 giây mỗi trang"
        >
          <defs>
            <pattern
              id="koma-pipeline-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1.5" cy="1.5" r="1" fill="var(--line-subtle)" />
            </pattern>
            <filter id="koma-pulse-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle technical darkroom registration dot grid */}
          <rect
            x="4"
            y="4"
            width="1112"
            height="324"
            rx="10"
            fill="url(#koma-pipeline-grid)"
          />

          {/* ================================================================
              BASE SCHEMATIC CONNECTOR TRACES
             ================================================================ */}
          <g
            className="pipeline-wires"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d={WIRE_1_TO_2} />
            <path d={WIRE_2_TO_3A} />
            <path d={WIRE_2_TO_3B} />
            <path d={WIRE_2_TO_3C} />
            <path d={WIRE_3A_TO_4} />
            <path d={WIRE_3B_TO_4} />
            <path d={WIRE_3C_TO_4} />
            <path d={WIRE_4_TO_5} />
          </g>

          {/* Directional flow overlay traces */}
          <g
            className="pipeline-wires-active"
            fill="none"
            strokeWidth="1.75"
            strokeDasharray="5 7"
            strokeLinecap="round"
            opacity={isPaused ? 0.25 : 0.72}
          >
            <path d={WIRE_1_TO_2} stroke="var(--accent)" />
            <path d={WIRE_2_TO_3A} stroke="var(--state-xray)" />
            <path d={WIRE_2_TO_3B} stroke="var(--accent)" />
            <path d={WIRE_2_TO_3C} stroke="var(--state-ready)" />
            <path d={WIRE_3A_TO_4} stroke="var(--state-xray)" />
            <path d={WIRE_3B_TO_4} stroke="var(--accent)" />
            <path d={WIRE_3C_TO_4} stroke="var(--state-ready)" />
            <path d={WIRE_4_TO_5} stroke="var(--state-ready)" />
          </g>

          {/* ================================================================
              STAGE 1: NGUỒN RAW NGOẠI
             ================================================================ */}
          <g className="pipeline-node">
            <rect
              x="12"
              y="118"
              width="156"
              height="96"
              rx="10"
              fill="var(--bg-surface)"
              stroke="var(--line-strong)"
              strokeWidth="1.25"
            />
            <text
              x="24"
              y="141"
              fill="var(--ink-muted)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              letterSpacing="0.04em"
            >
              01 · RAW INPUT
            </text>
            <text
              x="24"
              y="165"
              fill="var(--ink-primary)"
              fontFamily="var(--font-sans)"
              fontSize="13"
              fontWeight="600"
            >
              Nguồn Raw Ngoại
            </text>
            <text
              x="24"
              y="189"
              fill="var(--accent)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="500"
            >
              JP / KR / CN Stream
            </text>
            <circle cx="168" cy="166" r="3.5" fill="var(--accent)" />
          </g>

          {/* ================================================================
              STAGE 2: PROXY GIẢI MÃ
             ================================================================ */}
          <g className="pipeline-node">
            <rect
              x="204"
              y="118"
              width="166"
              height="96"
              rx="10"
              fill="var(--bg-surface)"
              stroke="var(--line-strong)"
              strokeWidth="1.25"
            />
            <circle cx="204" cy="166" r="3.5" fill="var(--ink-secondary)" />
            <text
              x="216"
              y="141"
              fill="var(--ink-muted)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              letterSpacing="0.04em"
            >
              02 · EDGE PROXY
            </text>
            <text
              x="216"
              y="165"
              fill="var(--ink-primary)"
              fontFamily="var(--font-sans)"
              fontSize="13"
              fontWeight="600"
            >
              Proxy Giải Mã
            </text>
            <text
              x="216"
              y="189"
              fill="var(--state-warn)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="500"
            >
              Bypass Referer / WebP
            </text>
            <circle cx="370" cy="166" r="3.5" fill="var(--state-warn)" />
          </g>

          {/* ================================================================
              STAGE 3: 3 LUỒNG SONG SONG (PARALLEL GPU CLUSTER)
             ================================================================ */}
          <g className="pipeline-cluster">
            <rect
              x="414"
              y="12"
              width="266"
              height="308"
              rx="12"
              fill="var(--bg-panel)"
              fillOpacity="0.65"
              stroke="var(--line-strong)"
              strokeWidth="1.2"
              strokeDasharray="5 4"
            />
            <text
              x="428"
              y="33"
              fill="var(--ink-primary)"
              fontFamily="var(--font-sans)"
              fontSize="11.5"
              fontWeight="600"
            >
              03 · 3 Luồng Song Song
            </text>
            <text
              x="666"
              y="33"
              textAnchor="end"
              fill="var(--ink-muted)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
            >
              GPU WORKERS
            </text>

            {/* Lane A: YOLOv9 Detect */}
            <g className="pipeline-lane">
              <rect
                x="428"
                y="48"
                width="238"
                height="68"
                rx="9"
                fill="var(--bg-surface)"
                stroke="var(--line-strong)"
                strokeWidth="1.2"
              />
              <circle cx="428" cy="82" r="3.2" fill="var(--state-xray)" />
              <text
                x="442"
                y="74"
                fill="var(--state-xray)"
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontWeight="600"
              >
                LANE A · YOLOv9 Detect
              </text>
              <text
                x="442"
                y="96"
                fill="var(--ink-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="11"
              >
                Tách khung thoại &amp; SFX
              </text>
              <circle cx="666" cy="82" r="3.2" fill="var(--state-xray)" />
            </g>

            {/* Lane B: Vision OCR */}
            <g className="pipeline-lane">
              <rect
                x="428"
                y="132"
                width="238"
                height="68"
                rx="9"
                fill="var(--bg-surface)"
                stroke="var(--line-accent)"
                strokeWidth="1.2"
              />
              <circle cx="428" cy="166" r="3.2" fill="var(--accent)" />
              <text
                x="442"
                y="158"
                fill="var(--accent)"
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontWeight="600"
              >
                LANE B · Vision OCR
              </text>
              <text
                x="442"
                y="180"
                fill="var(--ink-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="11"
              >
                Trích xuất Kanji / Hangul / Hán tự
              </text>
              <circle cx="666" cy="166" r="3.2" fill="var(--accent)" />
            </g>

            {/* Lane C: LaMa Inpaint */}
            <g className="pipeline-lane">
              <rect
                x="428"
                y="216"
                width="238"
                height="68"
                rx="9"
                fill="var(--bg-surface)"
                stroke="var(--line-strong)"
                strokeWidth="1.2"
              />
              <circle cx="428" cy="250" r="3.2" fill="var(--state-ready)" />
              <text
                x="442"
                y="242"
                fill="var(--state-ready)"
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontWeight="600"
              >
                LANE C · LaMa Inpaint
              </text>
              <text
                x="442"
                y="264"
                fill="var(--ink-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="11"
              >
                Xóa sạch chữ gốc, giữ nét vẽ
              </text>
              <circle cx="666" cy="250" r="3.2" fill="var(--state-ready)" />
            </g>
          </g>

          {/* ================================================================
              STAGE 4: LLM + TỪ ĐIỂN XƯNG HÔ
             ================================================================ */}
          <g className="pipeline-node">
            <rect
              x="724"
              y="118"
              width="168"
              height="96"
              rx="10"
              fill="var(--bg-surface)"
              stroke="var(--line-strong)"
              strokeWidth="1.25"
            />
            <circle cx="724" cy="166" r="3.5" fill="var(--accent)" />
            <text
              x="736"
              y="141"
              fill="var(--ink-muted)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              letterSpacing="0.04em"
            >
              04 · CONTEXT MEMORY
            </text>
            <text
              x="736"
              y="165"
              fill="var(--ink-primary)"
              fontFamily="var(--font-sans)"
              fontSize="12.5"
              fontWeight="600"
            >
              LLM + Từ Điển Xưng Hô
            </text>
            <text
              x="736"
              y="189"
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
              fontSize="11"
            >
              Đồng bộ đại từ nhân vật
            </text>
            <circle cx="892" cy="166" r="3.5" fill="var(--state-ready)" />
          </g>

          {/* ================================================================
              STAGE 5: DÀN CHỮ ĐÍCH
             ================================================================ */}
          <g className="pipeline-node pipeline-node-output">
            <rect
              x="924"
              y="106"
              width="184"
              height="120"
              rx="10"
              fill="var(--bg-elevated)"
              stroke="var(--state-ready)"
              strokeWidth="1.4"
            />
            <circle cx="924" cy="166" r="3.5" fill="var(--state-ready)" />
            <text
              x="936"
              y="129"
              fill="var(--state-ready)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="0.04em"
            >
              05 · TYPESET OUTPUT
            </text>
            <text
              x="936"
              y="153"
              fill="var(--ink-primary)"
              fontFamily="var(--font-sans)"
              fontSize="13.5"
              fontWeight="700"
            >
              Dàn Chữ Đích
            </text>
            <text
              x="936"
              y="175"
              fill="var(--ink-secondary)"
              fontFamily="var(--font-mono)"
              fontSize="10.2"
            >
              VI · EN · FR · ES · JA · KO
            </text>
            <rect
              x="936"
              y="188"
              width="104"
              height="22"
              rx="6"
              fill="var(--state-ready-soft)"
            />
            <text
              x="988"
              y="203"
              textAnchor="middle"
              fill="var(--state-ready)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="600"
            >
              0.74s/trang
            </text>
          </g>

          {/* ================================================================
              SYNCHRONIZED 2.8s CAUSAL PULSE WAVE ALONG CONNECTOR PATHS
             ================================================================ */}
          <g
            className="pipeline-pulses"
            filter="url(#koma-pulse-glow)"
            opacity={isPaused ? 0.28 : 1}
          >
              {/* Segment 1 -> 2 (0.00 - 0.22 of 2.8s) */}
              <circle r="4.2" fill="var(--accent)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;1;1"
                  keyTimes="0;0.22;1"
                  calcMode="linear"
                  path={WIRE_1_TO_2}
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0;0"
                  keyTimes="0;0.03;0.20;0.23;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Segment 2 -> 3 Parallel Branching (0.24 - 0.52 of 2.8s) */}
              <circle r="3.8" fill="var(--state-xray)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.24;0.52;1"
                  calcMode="linear"
                  path={WIRE_2_TO_3A}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.23;0.26;0.50;0.53;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r="4" fill="var(--accent)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.24;0.52;1"
                  calcMode="linear"
                  path={WIRE_2_TO_3B}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.23;0.26;0.50;0.53;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r="3.8" fill="var(--state-ready)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.24;0.52;1"
                  calcMode="linear"
                  path={WIRE_2_TO_3C}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.23;0.26;0.50;0.53;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Segment 3 -> 4 Parallel Convergence (0.55 - 0.82 of 2.8s) */}
              <circle r="3.8" fill="var(--state-xray)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.55;0.82;1"
                  calcMode="linear"
                  path={WIRE_3A_TO_4}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.54;0.57;0.80;0.83;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r="4" fill="var(--accent)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.55;0.82;1"
                  calcMode="linear"
                  path={WIRE_3B_TO_4}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.54;0.57;0.80;0.83;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r="3.8" fill="var(--state-ready)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.55;0.82;1"
                  calcMode="linear"
                  path={WIRE_3C_TO_4}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0;0"
                  keyTimes="0;0.54;0.57;0.80;0.83;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Segment 4 -> 5 Final Typeset Delivery (0.84 - 1.00 of 2.8s) */}
              <circle r="4.5" fill="var(--state-ready)">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  keyPoints="0;0;1"
                  keyTimes="0;0.84;1"
                  calcMode="linear"
                  path={WIRE_4_TO_5}
                />
                <animate
                  attributeName="opacity"
                  values="0;0;1;1;0"
                  keyTimes="0;0.83;0.86;0.97;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
        </svg>
      </div>

      <div className="pipeline-legend" aria-label="Chú giải các luồng xử lý AI">
        <div className="pipeline-legend-item">
          <span className="pipeline-legend-swatch" data-lane="detect" aria-hidden="true" />
          <span>YOLOv9: Tách tọa độ khung thoại &amp; chữ tượng thanh</span>
        </div>
        <div className="pipeline-legend-item">
          <span className="pipeline-legend-swatch" data-lane="ocr" aria-hidden="true" />
          <span>Vision OCR + LLM: Nhận diện CJK &amp; khóa đại từ nhân vật</span>
        </div>
        <div className="pipeline-legend-item">
          <span className="pipeline-legend-swatch" data-lane="inpaint" aria-hidden="true" />
          <span>LaMa Inpaint: Tái tạo lưới mực nền tranh không để vệt xóa</span>
        </div>
      </div>
    </div>
  );
}
