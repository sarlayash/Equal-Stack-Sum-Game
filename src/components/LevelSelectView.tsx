import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { formatNum } from '../game/engine';
import { CAMPAIGN_LEVELS } from '../game/levels';
import type { SavedStats, StackLevel } from '../game/types';

interface LevelSelectViewProps {
  stats: SavedStats;
  onSelectLevel: (level: StackLevel) => void;
  onOpenCustom: () => void;
}

export const LevelSelectView: React.FC<LevelSelectViewProps> = ({
  stats,
  onSelectLevel,
  onOpenCustom,
}) => {
  const totalStars = Object.values(stats.levelProgress).reduce((a, b) => a + b.stars, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
            Campaign Bays
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ten curated scenarios beginning with Sample Input 0 and Sample Input 1 ·{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {totalStars}/{CAMPAIGN_LEVELS.length * 3} stars
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCustom}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          Load Custom Stdin Case
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {CAMPAIGN_LEVELS.map((level) => {
          const progress = stats.levelProgress[level.id];
          const stars = progress?.stars ?? 0;

          return (
            <button
              key={level.id}
              type="button"
              onClick={() => onSelectLevel(level)}
              className="group text-left rounded-xl bg-white border border-slate-200 hover:border-blue-500 p-4 transition-all flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-500 tabular-nums">
                    {String(level.number).padStart(2, '0')}
                  </span>
                  <span className="text-slate-500">
                    {level.tag ?? level.difficulty}
                  </span>
                </div>

                <h2 className="mt-2 font-display font-semibold text-base text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                  {level.title}
                </h2>

                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {level.subtitle}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  <span>
                    n={level.stacks[0].length}/{level.stacks[1].length}/{level.stacks[2].length}
                  </span>
                  <span>
                    {progress?.completed ? `sum ${formatNum(level.optimalSum)}` : `${level.optimalMoves} moves`}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= stars
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    ))}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
