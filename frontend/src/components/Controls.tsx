/**
 * Ethereal Control Panel - Minimal, elegant controls that complement the art.
 */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useVisualizationStore } from '../store/visualizationStore';

export const Controls: React.FC = () => {
  const {
    currentWeekId,
    availableWeeks,
    isPlaying,
    setCurrentWeek,
    setIsPlaying,
    filters,
    setFilters,
    is3DMode,
    setIs3DMode,
  } = useVisualizationStore();
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  const handleRefreshData = async () => {
    setIsRefreshing(true);
    setRefreshMessage('Fetching latest news...');
    
    try {
      await axios.post('/api/scrape/trigger');
      setRefreshMessage('Scraping in progress... This may take a few minutes.');
      
      // Poll for completion
      setTimeout(() => {
        setRefreshMessage('Refresh the page in a minute to see new data');
        setTimeout(() => {
          setRefreshMessage(null);
          setIsRefreshing(false);
        }, 5000);
      }, 3000);
    } catch (error) {
      setRefreshMessage('Error triggering refresh');
      setTimeout(() => {
        setRefreshMessage(null);
        setIsRefreshing(false);
      }, 3000);
    }
  };

  const handleWeekChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentWeek(e.target.value);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleSentimentFilter = (type: 'positive' | 'neutral' | 'negative') => {
    setFilters({
      ...filters,
      sentiment: {
        ...filters.sentiment,
        [type]: !filters.sentiment[type],
      },
    });
  };

  return (
    <div className="fixed top-0 left-0 right-0 p-6 pointer-events-none z-40">
      <div className="max-w-7xl mx-auto flex items-start justify-between">
        {/* Title with ethereal styling */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="pointer-events-auto"
        >
          <h1 className="text-3xl font-extralight tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-purple-200 to-cyan-200 mb-1">
            MEDIA ESSENCE
          </h1>
          <p className="text-xs tracking-[0.3em] text-gray-500 uppercase font-light">
            The week's stories, visualized
          </p>
        </motion.div>

        {/* Controls cluster */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="flex items-center gap-3 pointer-events-auto"
        >
          {/* Week Selector */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
            <div className="relative flex items-center gap-3 bg-black/30 backdrop-blur-xl rounded-xl px-4 py-2.5 border border-white/5">
              <span className="text-xs tracking-widest text-gray-500 uppercase">
                Week
              </span>
              <select
                id="week-select"
                value={currentWeekId || ''}
                onChange={handleWeekChange}
                className="bg-transparent text-white/90 text-sm font-light tracking-wide border-none outline-none cursor-pointer appearance-none pr-6"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23ffffff50'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0 center',
                  backgroundSize: '16px',
                }}
              >
                {availableWeeks.map((week) => (
                  <option
                    key={week}
                    value={week}
                    className="bg-gray-900 text-white"
                  >
                    {week}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Play/Pause */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
            <button
              onClick={togglePlayPause}
              className="relative bg-black/30 backdrop-blur-xl rounded-xl p-2.5 border border-white/5 hover:border-white/10 transition-all"
              title={isPlaying ? 'Pause flow' : 'Resume flow'}
            >
              {isPlaying ? (
                <svg
                  className="w-5 h-5 text-white/80"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-white/80"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* 3D Mode Toggle */}
          <div className="group relative">
            <div className={`absolute -inset-0.5 bg-gradient-to-r ${is3DMode ? 'from-red-500/40 to-cyan-500/40' : 'from-gray-500/20 to-gray-500/20'} rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-500`} />
            <button
              onClick={() => setIs3DMode(!is3DMode)}
              className={`relative backdrop-blur-xl rounded-xl px-3 py-2.5 border transition-all flex items-center gap-2 ${
                is3DMode 
                  ? 'bg-gradient-to-r from-red-500/20 to-cyan-500/20 border-white/20' 
                  : 'bg-black/30 border-white/5 hover:border-white/10'
              }`}
              title={is3DMode ? 'Disable 3D glasses mode' : 'Enable 3D glasses mode'}
            >
              {/* 3D Glasses Icon */}
              <svg
                className={`w-5 h-5 ${is3DMode ? 'text-white' : 'text-white/60'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M2 12.5c0-1.5 1.5-3 4-3h2c1 0 2 .5 2.5 1.5.5-1 1.5-1.5 2.5-1.5h2c2.5 0 4 1.5 4 3s-1.5 3-4 3h-2c-1 0-2-.5-2.5-1.5-.5 1-1.5 1.5-2.5 1.5H6c-2.5 0-4-1.5-4-3z"
                />
                <circle cx="6" cy="12.5" r="2" fill={is3DMode ? '#ef4444' : 'currentColor'} fillOpacity={is3DMode ? 1 : 0.3} />
                <circle cx="18" cy="12.5" r="2" fill={is3DMode ? '#06b6d4' : 'currentColor'} fillOpacity={is3DMode ? 1 : 0.3} />
              </svg>
              <span className={`text-xs tracking-widest uppercase ${is3DMode ? 'text-white' : 'text-white/60'}`}>
                3D {is3DMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* Refresh Data Button */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
            <button
              onClick={handleRefreshData}
              disabled={isRefreshing}
              className={`relative bg-black/30 backdrop-blur-xl rounded-xl px-3 py-2.5 border border-white/5 hover:border-white/10 transition-all flex items-center gap-2 ${
                isRefreshing ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              title="Fetch latest news from sources"
            >
              <svg
                className={`w-4 h-4 text-white/70 ${isRefreshing ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span className="text-xs tracking-widest text-white/70 uppercase">
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </span>
            </button>
          </div>

          {/* Sentiment Filters - Ethereal Pills */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
            <div className="relative bg-black/30 backdrop-blur-xl rounded-xl px-3 py-2 border border-white/5 flex items-center gap-2">
              <span className="text-xs tracking-widest text-gray-500 uppercase mr-1">
                Mood
              </span>
              
              {/* Positive - Warm glow */}
              <button
                onClick={() => toggleSentimentFilter('positive')}
                className={`relative px-3 py-1 rounded-full text-xs font-light tracking-wide transition-all duration-300 ${
                  filters.sentiment.positive
                    ? 'text-pink-200'
                    : 'text-gray-600'
                }`}
              >
                {filters.sentiment.positive && (
                  <motion.div
                    layoutId="sentiment-positive"
                    className="absolute inset-0 bg-gradient-to-r from-pink-500/30 to-rose-500/30 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative">Warm</span>
              </button>

              {/* Neutral - Soft glow */}
              <button
                onClick={() => toggleSentimentFilter('neutral')}
                className={`relative px-3 py-1 rounded-full text-xs font-light tracking-wide transition-all duration-300 ${
                  filters.sentiment.neutral
                    ? 'text-purple-200'
                    : 'text-gray-600'
                }`}
              >
                {filters.sentiment.neutral && (
                  <motion.div
                    layoutId="sentiment-neutral"
                    className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-violet-500/30 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative">Neutral</span>
              </button>

              {/* Negative - Cool glow */}
              <button
                onClick={() => toggleSentimentFilter('negative')}
                className={`relative px-3 py-1 rounded-full text-xs font-light tracking-wide transition-all duration-300 ${
                  filters.sentiment.negative
                    ? 'text-cyan-200'
                    : 'text-gray-600'
                }`}
              >
                {filters.sentiment.negative && (
                  <motion.div
                    layoutId="sentiment-negative"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative">Cool</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle gradient overlay at top */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/40 via-black/20 to-transparent pointer-events-none -z-10" />

      {/* Refresh status message */}
      {refreshMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-black/60 backdrop-blur-xl rounded-lg px-4 py-2 border border-emerald-500/30 pointer-events-auto"
        >
          <span className="text-sm text-emerald-300">{refreshMessage}</span>
        </motion.div>
      )}
    </div>
  );
};
