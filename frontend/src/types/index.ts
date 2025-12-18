/**
 * TypeScript type definitions for the application.
 */

export interface Keyword {
  id: number;
  text: string;
  week_id: string;
  frequency: number;
  avg_sentiment: number; // -1 to 1
  importance_score: number; // 0 to 1
  entity_type: string;
}

export interface KeywordRelationship {
  id: number;
  keyword_1_id: number;
  keyword_2_id: number;
  keyword_1_text?: string;
  keyword_2_text?: string;
  strength: number; // 0 to 1
  week_id: string;
}

export interface Article {
  id: number;
  title: string;
  source: string;
  url: string;
  published_at: string;
  week_id: string;
  content?: string;
}

export interface WeeklySnapshot {
  id: number;
  week_id: string;
  article_count: number;
  keyword_count: number;
  processed_at: string;
}

export interface VisualizationData {
  week_id: string;
  keywords: Keyword[];
  relationships: KeywordRelationship[];
  metadata: WeeklySnapshot;
}

export interface KeywordParticle {
  id: number;
  text: string;
  position: [number, number, number];
  velocity: [number, number, number];
  mass: number;
  size: number;
  color: string;
  sentiment: number;
  frequency: number;
  importance: number;
  entity_type: string;
}

export interface FilterState {
  sentiment: {
    positive: boolean;
    neutral: boolean;
    negative: boolean;
  };
  entityTypes: string[];
  sources: string[];
}


