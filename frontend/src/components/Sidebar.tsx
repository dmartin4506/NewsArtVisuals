/**
 * Ethereal Sidebar - Beautiful details panel for keyword exploration.
 */
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVisualizationStore } from '../store/visualizationStore';
import { useNewsData } from '../hooks/useNewsData';

// Get gradient based on sentiment
const getSentimentGradient = (sentiment: number): string => {
  if (sentiment > 0.2) {
    return 'from-pink-500 via-rose-500 to-amber-500';
  } else if (sentiment < -0.2) {
    return 'from-indigo-500 via-blue-500 to-cyan-500';
  }
  return 'from-purple-500 via-violet-500 to-fuchsia-500';
};

const getSentimentColors = (sentiment: number) => {
  if (sentiment > 0.2) {
    return { primary: 'text-pink-300', secondary: 'text-rose-400', bg: 'bg-pink-500/10' };
  } else if (sentiment < -0.2) {
    return { primary: 'text-cyan-300', secondary: 'text-blue-400', bg: 'bg-cyan-500/10' };
  }
  return { primary: 'text-purple-300', secondary: 'text-violet-400', bg: 'bg-purple-500/10' };
};

export const Sidebar: React.FC = () => {
  const { selectedKeyword, sidebarOpen, setSidebarOpen, currentWeekId } =
    useVisualizationStore();
  const { fetchKeywordDetails } = useNewsData();
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedKeyword && currentWeekId) {
      setLoading(true);
      fetchKeywordDetails(currentWeekId, selectedKeyword.text).then((data) => {
        setDetails(data);
        setLoading(false);
      });
    }
  }, [selectedKeyword, currentWeekId, fetchKeywordDetails]);

  const handleClose = () => {
    setSidebarOpen(false);
  };

  const colors = selectedKeyword
    ? getSentimentColors(selectedKeyword.avg_sentiment)
    : getSentimentColors(0);

  return (
    <AnimatePresence>
      {sidebarOpen && selectedKeyword && (
        <>
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />

          {/* Sidebar panel */}
          <motion.div
            initial={{ x: 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 420, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-[400px] z-50 pointer-events-auto"
          >
            {/* Glow effect */}
            <div
              className={`absolute -left-20 top-1/4 w-40 h-1/2 bg-gradient-to-r ${getSentimentGradient(
                selectedKeyword.avg_sentiment
              )} blur-3xl opacity-20`}
            />

            {/* Main panel */}
            <div className="relative h-full bg-black/80 backdrop-blur-2xl border-l border-white/5 overflow-hidden">
              {/* Gradient accent */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b ${getSentimentGradient(
                  selectedKeyword.avg_sentiment
                )}`}
              />

              {/* Header */}
              <div className="relative px-8 pt-8 pb-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <motion.h2
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`text-3xl font-light tracking-wide ${colors.primary} mb-2 truncate`}
                    >
                      {selectedKeyword.text}
                    </motion.h2>
                    <div className="flex items-center gap-2 text-xs tracking-widest text-gray-500 uppercase">
                      <span>{selectedKeyword.entity_type}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleClose}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors ml-4"
                  >
                    <svg
                      className="w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Scrollable content */}
              <div className="h-[calc(100%-120px)] overflow-y-auto px-8 pb-8 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border border-white/10 animate-pulse" />
                      <div
                        className={`absolute inset-2 rounded-full bg-gradient-to-r ${getSentimentGradient(
                          selectedKeyword.avg_sentiment
                        )} animate-spin opacity-30`}
                        style={{ animationDuration: '2s' }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Stats Grid */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="grid grid-cols-2 gap-4"
                    >
                      <div className={`${colors.bg} rounded-2xl p-5`}>
                        <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mb-2">
                          Frequency
                        </div>
                        <div className="text-4xl font-extralight text-white tabular-nums">
                          {selectedKeyword.frequency}
                        </div>
                      </div>
                      <div className={`${colors.bg} rounded-2xl p-5`}>
                        <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mb-2">
                          Sentiment
                        </div>
                        <div
                          className={`text-4xl font-extralight tabular-nums bg-gradient-to-r ${getSentimentGradient(
                            selectedKeyword.avg_sentiment
                          )} bg-clip-text text-transparent`}
                        >
                          {selectedKeyword.avg_sentiment > 0 ? '+' : ''}
                          {selectedKeyword.avg_sentiment.toFixed(2)}
                        </div>
                      </div>
                    </motion.div>

                    {/* Sentiment Scale */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className={`${colors.bg} rounded-2xl p-5`}
                    >
                      <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mb-4">
                        Sentiment Spectrum
                      </div>
                      <div className="relative h-2 rounded-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 overflow-hidden">
                        {/* Indicator */}
                        <motion.div
                          initial={{ left: '50%' }}
                          animate={{
                            left: `${((selectedKeyword.avg_sentiment + 1) / 2) * 100}%`,
                          }}
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white shadow-lg shadow-white/30"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] tracking-wider text-gray-600 mt-2">
                        <span>NEGATIVE</span>
                        <span>NEUTRAL</span>
                        <span>POSITIVE</span>
                      </div>
                    </motion.div>

                    {/* Related Keywords */}
                    {details?.related_keywords?.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <h3 className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mb-4">
                          Connected Topics
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {details.related_keywords.slice(0, 10).map((kw: any) => (
                            <span
                              key={kw.id}
                              className={`px-4 py-2 ${colors.bg} rounded-full text-sm font-light ${colors.primary} hover:bg-white/10 transition-colors cursor-pointer`}
                            >
                              {kw.text}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Related Articles */}
                    {details?.articles?.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                      >
                        <h3 className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mb-4">
                          Related Stories
                        </h3>
                        <div className="space-y-3">
                          {details.articles.map((article: any, index: number) => (
                            <motion.a
                              key={article.id}
                              href={article.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.3 + index * 0.05 }}
                              className="block p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all group"
                            >
                              <div className="text-sm font-light text-white/90 mb-2 line-clamp-2 group-hover:text-white transition-colors">
                                {article.title}
                              </div>
                              <div className="flex items-center gap-2 text-[10px] tracking-wider text-gray-500">
                                <span className="uppercase">{article.source}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-600" />
                                <span>
                                  {new Date(article.published_at).toLocaleDateString(
                                    'en-US',
                                    { month: 'short', day: 'numeric' }
                                  )}
                                </span>
                                <svg
                                  className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                  />
                                </svg>
                              </div>
                            </motion.a>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Empty state */}
                    {!details?.related_keywords?.length && !details?.articles?.length && !loading && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                          <svg
                            className="w-8 h-8 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1}
                              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                            />
                          </svg>
                        </div>
                        <div className="text-sm text-gray-500 font-light">
                          No additional details available
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
