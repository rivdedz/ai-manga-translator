export interface TranslationBlock {
  id: number;
  category: 'dialogue' | 'narration' | 'ui' | 'sign' | 'sfx' | 'other';
  text_original: string;
  text_translated: string;
  text_romaji?: string;
  notes: string;
  box_2d: number[]; // [ymin, xmin, ymax, xmax] 0-1000 scale
}

export interface TranslationResult {
  target_language: string;
  blocks: TranslationBlock[];
}

export enum TargetLanguage {
  INDONESIAN = 'Indonesian',
  ENGLISH = 'English',
  JAPANESE = 'Japanese',
  KOREAN = 'Korean',
  CHINESE_SIMPLIFIED = 'Chinese (Simplified)',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German'
}