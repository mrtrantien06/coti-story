export type AppView = 'discover' | 'reader' | 'sources' | 'glossary';

export type TargetLanguage = 'vi' | 'en' | 'ja' | 'ko' | 'fr' | 'es';

export type SourceOrigin = 'JP_RAW' | 'KR_WEBTOON' | 'CN_MANHUA' | 'EN_COMIC';

export type ReaderOverlayMode = 'inpaint' | 'bilingual' | 'xray' | 'raw';

export type ReadingLayoutMode = 'webtoon' | 'paged';

export type TypesetFontId = 'editorial-sans' | 'comic-dialogue' | 'mono-tech';

export type SceneArtworkId =
  | 'blade-rain'
  | 'seoul-gate'
  | 'jade-palace'
  | 'cyber-shibuya';

export interface LanguageOption {
  code: TargetLanguage;
  label: string;
  nativeName: string;
  shortCode: string;
}

export interface SpeechBubble {
  id: string;
  x: number; // % from left
  y: number; // % from top
  width: number; // % width
  height: number; // % height
  shape: 'ellipse' | 'rect' | 'shout' | 'narration';
  verticalRaw?: boolean;
  rawText: string;
  romanized: string;
  speaker: string;
  pronounRule: string;
  ocrConfidence: number;
  translations: Record<TargetLanguage, string>;
}

export interface ComicPage {
  pageNumber: number;
  title: string;
  aspectRatio: string;
  sceneId: SceneArtworkId;
  variant: 1 | 2 | 3;
  inpaintLatencyMs: number;
  bubbles: SpeechBubble[];
}

export interface ComicChapter {
  id: string;
  number: number;
  rawTitle: string;
  viTitle: string;
  sourceUrl: string;
  pageCount: number;
  status: 'translated' | 'streaming' | 'raw_ready';
  updatedAt: string;
}

export interface ComicSeries {
  id: string;
  slug: string;
  rawTitle: string;
  romanizedTitle: string;
  viTitle: string;
  origin: SourceOrigin;
  sourceDomain: string;
  sourceUrl: string;
  author: string;
  genres: string[];
  synopsis: string;
  coverSceneId: SceneArtworkId;
  totalChapters: number;
  avgLatencySec: number;
  glossaryCount: number;
  chapters: ComicChapter[];
  pages: ComicPage[];
}

export interface SourceConnector {
  id: string;
  name: string;
  domain: string;
  origin: SourceOrigin;
  regionLabel: string;
  latencyMs: number;
  status: 'online' | 'degraded';
  antiHotlinkBypass: string;
  supportedFormats: string[];
  sampleUrl: string;
}

export type PipelineStageId =
  | 'fetch_raw'
  | 'detect_bubbles'
  | 'vision_ocr'
  | 'llm_translate'
  | 'inpaint_done';

export interface CrawlQueueJob {
  id: string;
  url: string;
  seriesTitle: string;
  chapterLabel: string;
  origin: SourceOrigin;
  targetLang: TargetLanguage;
  stage: PipelineStageId;
  progress: number;
  pagesDone: number;
  pagesTotal: number;
}

export interface GlossaryTerm {
  id: string;
  seriesId: string;
  rawTerm: string;
  reading: string;
  translatedTerm: string;
  category: 'character' | 'pronoun' | 'skill' | 'location';
  pronounPair: string;
  note: string;
  locked: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  detail: string;
  tone: 'default' | 'success' | 'warning';
}
