/**
 * Ethereal Metadata Overlay - Beautiful tooltip for keyword information.
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVisualizationStore } from '../store/visualizationStore';

// Get gradient colors based on sentiment
const getSentimentGradient = (sentiment: number): string => {
  if (sentiment > 0.2) {
    return 'from-pink-500/80 via-rose-500/80 to-amber-500/80';
  } else if (sentiment < -0.2) {
    return 'from-indigo-500/80 via-blue-500/80 to-cyan-500/80';
  }
  return 'from-purple-500/80 via-violet-500/80 to-fuchsia-500/80';
};

const getSentimentLabel = (sentiment: number): string => {
  if (sentiment > 0.5) return 'Very Positive';
  if (sentiment > 0.2) return 'Positive';
  if (sentiment > -0.2) return 'Neutral';
  if (sentiment > -0.5) return 'Negative';
  return 'Very Negative';
};

export const MetadataOverlay: React.FC = () => {
  const { hoveredKeyword } = useVisualizationStore();

  return (
    <AnimatePresence>
      {hoveredKeyword && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="fixed bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-none z-50"
        >
          {/* Glow effect behind */}
          <div
            className={`absolute -inset-4 bg-gradient-to-r ${getSentimentGradient(
              hoveredKeyword.avg_sentiment
            )} rounded-3xl blur-2xl opacity-30`}
          />

          {/* Main card */}
          <div className="relative bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
            {/* Gradient accent bar */}
            <div
              className={`h-0.5 bg-gradient-to-r ${getSentimentGradient(
                hoveredKeyword.avg_sentiment
              )}`}
            />

            <div className="px-8 py-5">
              <div className="flex items-center gap-8">
                {/* Keyword name with ethereal styling */}
                <div className="min-w-0">
                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-2xl font-light tracking-wide text-white mb-1 truncate"
                  >
                    {hoveredKeyword.text}
                  </motion.h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tracking-widest text-gray-500 uppercase">
                      {hoveredKeyword.entity_type}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-gray-600" />
                    <span className="text-xs tracking-widest text-gray-500 uppercase">
                      {getSentimentLabel(hoveredKeyword.avg_sentiment)}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-12 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />

                {/* Stats with ethereal numbers */}
                <div className="flex gap-6">
                  {/* Mentions */}
                  <div className="text-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="text-3xl font-extralight text-white tabular-nums"
                    >
                      {hoveredKeyword.frequency}
                    </motion.div>
                    <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mt-0.5">
                      Mentions
                    </div>
                  </div>

                  {/* Sentiment indicator */}
                  <div className="text-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 }}
                      className={`text-3xl font-extralight tabular-nums bg-gradient-to-r ${getSentimentGradient(
                        hoveredKeyword.avg_sentiment
                      )} bg-clip-text text-transparent`}
                    >
                      {hoveredKeyword.avg_sentiment > 0 ? '+' : ''}
                      {hoveredKeyword.avg_sentiment.toFixed(2)}
                    </motion.div>
                    <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mt-0.5">
                      Sentiment
                    </div>
                  </div>

                  {/* Importance */}
                  <div className="text-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                      className="text-3xl font-extralight text-white tabular-nums"
                    >
                      {(hoveredKeyword.importance_score * 100).toFixed(0)}
                      <span className="text-lg text-gray-500">%</span>
                    </motion.div>
                    <div className="text-[10px] tracking-[0.2em] text-gray-500 uppercase mt-0.5">
                      Relevance
                    </div>
                  </div>
                </div>
              </div>

              {/* Subtle hint */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-4 pt-3 border-t border-white/5 text-center"
              >
                <span className="text-[10px] tracking-[0.15em] text-gray-600 uppercase">
                  Click to explore related stories
                </span>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
