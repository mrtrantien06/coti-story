import type { SceneArtworkId } from '../types/comic';

export interface ComicSceneSvgProps {
  sceneId: SceneArtworkId;
  variant?: 1 | 2 | 3;
  className?: string;
  showRawSfx?: boolean;
  preserveAspectRatio?: string;
}

const ARTWORK_MAP: Record<
  SceneArtworkId,
  {
    src: string;
    alt: string;
    sfxTop: { text: string; x: number; y: number; color: string; stroke: string; rotate: number };
    sfxMid: { text: string; x: number; y: number; color: string; stroke: string; rotate: number };
    seal: string;
  }
> = {
  'blade-rain': {
    src: '/art/blade-rain.jpg',
    alt: 'Trang truyện Seinen Manga Nhật Bản đen trắng nét mực mưa đêm Kyoto',
    sfxTop: {
      text: 'ザァァァ',
      x: 118,
      y: 120,
      color: '#121315',
      stroke: '#FAF7F0',
      rotate: -8,
    },
    sfxMid: {
      text: 'シュッ',
      x: 150,
      y: 720,
      color: '#FAF7F0',
      stroke: '#0C0D0E',
      rotate: -11,
    },
    seal: '黒鉄',
  },
  'seoul-gate': {
    src: '/art/seoul-gate.jpg',
    alt: 'Trang truyện Webtoon Hàn Quốc cổng thẳm đỏ rực trên bầu trời Seoul',
    sfxTop: {
      text: '쿠구구궁',
      x: 150,
      y: 126,
      color: '#FFB36B',
      stroke: '#120A08',
      rotate: -6,
    },
    sfxMid: {
      text: '번쩍',
      x: 168,
      y: 736,
      color: '#E5482E',
      stroke: '#FFF7F2',
      rotate: -10,
    },
    seal: '深淵',
  },
  'jade-palace': {
    src: '/art/jade-palace.jpg',
    alt: 'Trang truyện Manhua Tiên hiệp thủy mặc lầu các trên đỉnh núi sương mù',
    sfxTop: {
      text: '轰隆',
      x: 136,
      y: 132,
      color: '#8E281B',
      stroke: '#F6F1E5',
      rotate: -7,
    },
    sfxMid: {
      text: '铮——',
      x: 200,
      y: 720,
      color: '#195E4B',
      stroke: '#F7F3E9',
      rotate: -9,
    },
    seal: '天机',
  },
  'cyber-shibuya': {
    src: '/art/cyber-shibuya.jpg',
    alt: 'Trang truyện Cyberpunk Neo-Shibuya kiến trúc megastructure và HUD chiến thuật',
    sfxTop: {
      text: 'ガシャン',
      x: 154,
      y: 134,
      color: '#F3EFE6',
      stroke: '#0C0D0E',
      rotate: -6,
    },
    sfxMid: {
      text: 'ピピッ',
      x: 245,
      y: 486,
      color: '#E5482E',
      stroke: '#0C0D0E',
      rotate: -8,
    },
    seal: '零枠',
  },
};

/**
 * Renders genuine high-resolution studio comic/manga/webtoon artwork inside a
 * locked 900x1200 (3:4) coordinate plate, supporting sequential page crops
 * (variant 1, 2, 3) and removable raw CJK calligraphic SFX strokes.
 */
export function ComicSceneSvg({
  sceneId,
  variant = 1,
  className,
  showRawSfx = false,
  preserveAspectRatio = 'xMidYMid meet',
}: ComicSceneSvgProps) {
  const meta = ARTWORK_MAP[sceneId];

  // Variant 1 shows full 3-panel page; Variants 2 & 3 frame dramatic sequential crops
  const imageTransform =
    variant === 2
      ? 'translate(-45, -30) scale(1.12)'
      : variant === 3
        ? 'translate(-35, -145) scale(1.15)'
        : undefined;

  return (
    <svg
      viewBox="0 0 900 1200"
      preserveAspectRatio={preserveAspectRatio}
      className={className}
      role="img"
      aria-label={`${meta.alt} — Bản ${variant}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="900" height="1200" fill="#0B0C0D" />

      <g transform={imageTransform}>
        <image
          href={meta.src}
          x="0"
          y="0"
          width="900"
          height="1200"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      {/* Subtle Darkroom Archival Margin Frame */}
      <rect
        x="1"
        y="1"
        width="898"
        height="1198"
        fill="none"
        stroke="rgba(18, 19, 22, 0.35)"
        strokeWidth="2"
      />

      {/* Calligraphic Raw SFX Layer — visible on Raw scan, cleanly erased on AI Inpaint */}
      {showRawSfx && (
        <g aria-hidden="true" style={{ userSelect: 'none', pointerEvents: 'none' }}>
          <text
            x={meta.sfxTop.x}
            y={meta.sfxTop.y}
            transform={`rotate(${meta.sfxTop.rotate} ${meta.sfxTop.x} ${meta.sfxTop.y})`}
            fontFamily="'Shippori Mincho', 'Noto Sans JP', 'Noto Sans KR', serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="4"
            fill={meta.sfxTop.color}
            stroke={meta.sfxTop.stroke}
            strokeWidth="7"
            paintOrder="stroke fill"
          >
            {meta.sfxTop.text}
          </text>

          <text
            x={meta.sfxMid.x}
            y={meta.sfxMid.y}
            transform={`rotate(${meta.sfxMid.rotate} ${meta.sfxMid.x} ${meta.sfxMid.y})`}
            fontFamily="'Shippori Mincho', 'Noto Sans JP', 'Noto Sans KR', serif"
            fontWeight="800"
            fontSize="40"
            letterSpacing="3"
            fill={meta.sfxMid.color}
            stroke={meta.sfxMid.stroke}
            strokeWidth="6"
            paintOrder="stroke fill"
          >
            {meta.sfxMid.text}
          </text>

          {/* Raw Publisher Print Stamp in Bottom-Right Margin */}
          <g transform="translate(812, 1126)">
            <rect width="46" height="34" rx="1" fill="#C93822" opacity="0.92" />
            <text
              x="23"
              y="23"
              textAnchor="middle"
              fontFamily="'Shippori Mincho', serif"
              fontWeight="700"
              fontSize="16"
              fill="#FAF7F0"
            >
              {meta.seal}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}

export default ComicSceneSvg;
