export type CvTemplateBlockKind = "heading" | "paragraph" | "bullet" | "meta";

export interface CvTemplateColumn {
  id: string;
  index: number;
  x: number;
  width: number;
}

export interface CvTemplateTextBlock {
  id: string;
  pageIndex: number;
  sectionKey: string;
  columnId: string;
  columnIndex: number;
  columnKey: string;
  kind: CvTemplateBlockKind;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  originalX: number;
  originalY: number;
  originalWidth: number;
  originalHeight: number;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  fontName: string;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  textColor?: string;
  readingOrder: number;
  flowOrder: number;
  inferredGapAfter: number;
  bulletIndent?: number;
  textAlign: "left" | "center" | "right";
  whiteSpace: "pre-wrap";
  linkUrl?: string;
}

export interface CvTemplateRawTextItem {
  id: string;
  pageIndex: number;
  str: string;
  originalStr: string;
  transform: number[];
  viewportTransform: number[];
  x: number;
  y: number;
  baselineY: number;
  width: number;
  height: number;
  fontSize: number;
  lineHeightPx: number;
  fontFamily: string;
  fontName: string;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  isBulletMarker?: boolean;
  renderText?: string;
  bulletColor?: string;
  bulletFontSize?: number;
  bulletFontWeight?: number;
  bulletTextX?: number;
  dir?: string;
  hasEOL?: boolean;
  ascent?: number;
  descent?: number;
  vertical?: boolean;
  textColor?: string;
  linkUrl?: string;
}

export interface CvTemplateShape {
  id: string;
  pageIndex: number;
  kind: "line" | "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  opacity: number;
}

export interface CvTemplatePage {
  index: number;
  width: number;
  height: number;
  renderHeight?: number;
  backgroundImageUrl?: string;
  rawTextItems?: CvTemplateRawTextItem[];
  shapes?: CvTemplateShape[];
  columns?: CvTemplateColumn[];
  links?: Array<{
    id: string;
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
    url: string;
  }>;
  blocks: CvTemplateTextBlock[];
}

export interface CvTemplateLayout {
  sourceFileName: string;
  pages: CvTemplatePage[];
  extractedAtIso: string;
}

export interface CvStructuredContent {
  fullText: string;
  sections: Record<string, string>;
  blocks: CvTemplateTextBlock[];
}

export interface CvPersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface CvExperienceEntry {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  highlights: string[];
}

export interface CvEducationEntry {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  details: string[];
}

export interface CvProjectEntry {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  link: string;
  highlights: string[];
}

export interface CvCertificationEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
  details: string[];
}

export interface NormalizedCvData {
  personalInfo: CvPersonalInfo;
  summary: string;
  skills: string[];
  experience: CvExperienceEntry[];
  education: CvEducationEntry[];
  projects: CvProjectEntry[];
  certifications: CvCertificationEntry[];
}

export interface ParsedCvDocument {
  template: CvTemplateLayout;
  content: CvStructuredContent;
  normalized: NormalizedCvData;
}

export interface AtsScorerNormalization {
  active_components: string[];
  weights_used: Record<string, number>;
  component_contribution_pct: Record<string, number>;
}

export interface AtsScorerMatches {
  required_skills_matched: string[];
  required_skills_missing: string[];
  required_phrases_matched: string[];
  required_phrases_missing: string[];
  preferred_skills_matched: string[];
  preferred_skills_missing: string[];
  preferred_phrases_matched: string[];
  preferred_phrases_missing: string[];
}

export interface AtsScorerCvSummary {
  detected_skills: string[];
  estimated_years_experience: number | null;
  detected_titles: string[];
}

export interface AtsScorerNormalizedJd {
  job_title: string;
  seniority: string;
  required_skills: string[];
  required_phrases: string[];
  preferred_skills: string[];
  preferred_phrases: string[];
  domain_keywords: string[];
  responsibilities: string[];
  education_requirements: string[];
  years_min: number | null;
  years_max: number | null;
}

export interface AtsScorerResult {
  score: number;
  fit_level: string;
  normalization: AtsScorerNormalization;
  breakdown: Record<string, number>;
  matches: AtsScorerMatches;
  cv_summary: AtsScorerCvSummary;
  normalized_jd: AtsScorerNormalizedJd;
}

export interface AtsResultsSnapshot {
  result: AtsScorerResult;
  template: CvTemplateLayout | null;
  cvFileName: string;
  jdSourceLabel: string;
  createdAtIso: string;
  scorerMode?: "local" | "remote";
}
