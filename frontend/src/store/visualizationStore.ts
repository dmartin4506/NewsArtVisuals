/**
 * Zustand store for global visualization state.
 */
import { create } from 'zustand';
import { Keyword, KeywordRelationship, Article, VisualizationData, FilterState } from '../types';

interface VisualizationStore {
  // Data
  currentWeekId: string | null;
  availableWeeks: string[];
  keywords: Keyword[];
  relationships: KeywordRelationship[];
  articles: Article[];
  
  // UI State
  isPlaying: boolean;
  selectedKeyword: Keyword | null;
  hoveredKeyword: Keyword | null;
  filters: FilterState;
  sidebarOpen: boolean;
  loading: boolean;
  error: string | null;
  is3DMode: boolean;
  
  // Actions
  setCurrentWeek: (weekId: string) => void;
  setAvailableWeeks: (weeks: string[]) => void;
  setVisualizationData: (data: VisualizationData) => void;
  setIsPlaying: (playing: boolean) => void;
  setSelectedKeyword: (keyword: Keyword | null) => void;
  setHoveredKeyword: (keyword: Keyword | null) => void;
  setFilters: (filters: FilterState) => void;
  setSidebarOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setIs3DMode: (is3D: boolean) => void;
  reset: () => void;
}

const initialFilters: FilterState = {
  sentiment: {
    positive: true,
    neutral: true,
    negative: true,
  },
  entityTypes: [],
  sources: [],
};

export const useVisualizationStore = create<VisualizationStore>((set) => ({
  // Initial state
  currentWeekId: null,
  availableWeeks: [],
  keywords: [],
  relationships: [],
  articles: [],
  isPlaying: true,
  selectedKeyword: null,
  hoveredKeyword: null,
  filters: initialFilters,
  sidebarOpen: false,
  loading: false,
  error: null,
  is3DMode: false,
  
  // Actions
  setCurrentWeek: (weekId) => set({ currentWeekId: weekId }),
  
  setAvailableWeeks: (weeks) => set({ availableWeeks: weeks }),
  
  setVisualizationData: (data) => set({
    currentWeekId: data.week_id,
    keywords: data.keywords,
    relationships: data.relationships,
    loading: false,
    error: null,
  }),
  
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  
  setSelectedKeyword: (keyword) => set({
    selectedKeyword: keyword,
    sidebarOpen: keyword !== null,
  }),
  
  setHoveredKeyword: (keyword) => set({ hoveredKeyword: keyword }),
  
  setFilters: (filters) => set({ filters }),
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  setLoading: (loading) => set({ loading }),
  
  setError: (error) => set({ error, loading: false }),
  
  setIs3DMode: (is3D) => set({ is3DMode: is3D }),
  
  reset: () => set({
    currentWeekId: null,
    keywords: [],
    relationships: [],
    articles: [],
    selectedKeyword: null,
    hoveredKeyword: null,
    filters: initialFilters,
    sidebarOpen: false,
    error: null,
  }),
}));


