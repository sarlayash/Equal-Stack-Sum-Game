import React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Gift, Snowflake, Star } from 'lucide-react';
import { formatNum } from '../game/engine';
import {
  ALL_CAMPAIGN_LEVELS,
  CAMPAIGN_TRACKS,
  CHRISTMAS_LEVEL,
  getCampaignLevels,
  type StandardCampaignVariant,
} from '../game/levels';
import type { SavedStats, StackLevel } from '../game/types';

interface LevelSelectViewProps {
  stats: SavedStats;
  selectedVariant: StandardCampaignVariant;
  onSelectVariant: (variant: StandardCampaignVariant) => void;
  onSelectLevel: (level: StackLevel) => void;
  onOpenCustom: () => void;
}

export const LevelSelectView: React.FC<LevelSelectViewProps> = ({
  stats,
  selectedVariant,
  onSelectVariant,
  onSelectLevel,
  onOpenCustom,
}) => {
  const tracks: StandardCampaignVariant[] = ['top', 'bottom'];
  const activeMeta = CAMPAIGN_TRACKS[selectedVariant];
  const activeLevels = getCampaignLevels(selectedVariant);

  const countStars = (levels: StackLevel[]) =>
    levels.reduce((acc, lvl) => acc + (stats.levelProgress[lvl.id]?.stars ?? 0), 0);

  const countCleared = (levels: StackLevel[]) =>
    levels.reduce((acc, lvl) => acc + (stats.levelProgress[lvl.id]?.completed ? 1 : 0), 0);

  const combinedStars = countStars(ALL_CAMPAIGN_LEVELS);
  const combinedMaxStars = ALL_CAMPAIGN_LEVELS.length * 3;
  const activeStars = countStars(activeLevels);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
            Choose a Variation &amp; Bay
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            2 game variations · 10 curated levels each ·{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {combinedStars}/{combinedMaxStars} total stars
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

      {/* 2-Variation Option Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tracks.map((variant) => {
          const meta = CAMPAIGN_TRACKS[variant];
          const isSelected = selectedVariant === variant;
          const stars = countStars(meta.levels);
          const cleared = countCleared(meta.levels);
          const isBottom = variant === 'bottom';

          return (
            <button
              key={variant}
              type="button"
              onClick={() => onSelectVariant(variant)}
              aria-pressed={isSelected}
              className={`text-left rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? isBottom
                    ? 'bg-emerald-950 text-white border-emerald-500 shadow-md'
                    : 'bg-slate-950 text-white border-blue-500 shadow-md'
                  : 'bg-white text-slate-950 border-slate-200 hover:border-slate-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wide">
                    {isBottom ? (
                      <ArrowDown className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-300' : 'text-emerald-700'}`} />
                    ) : (
                      <ArrowUp className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-300' : 'text-blue-700'}`} />
                    )}
                    <span className={isSelected ? (isBottom ? 'text-emerald-300' : 'text-blue-300') : 'text-slate-500'}>
                      {isBottom ? 'Variation 2 · Floor Chute' : 'Variation 1 · Classic'}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-lg leading-snug">
                    {meta.shortTitle}
                  </h2>
                  <p className={`text-xs leading-relaxed ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                    {meta.tagline}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold tabular-nums ${
                    isSelected
                      ? isBottom
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                        : 'bg-blue-500/20 text-blue-200 border border-blue-400/40'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {cleared}/10
                </span>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                <span className={`font-mono tabular-nums flex items-center gap-1.5 ${isSelected ? 'text-amber-300' : 'text-slate-700'}`}>
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {stars}/30 stars
                </span>
                <span className={`font-semibold ${isSelected ? 'text-white' : 'text-blue-700'}`}>
                  {isSelected ? 'Viewing 10 levels' : 'Switch track →'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Christmas Week Special Bonus Card */}
      <button
        type="button"
        onClick={() => onSelectLevel(CHRISTMAS_LEVEL)}
        className="group w-full text-left rounded-2xl p-4 sm:p-5 border border-amber-400/60 bg-gradient-to-r from-[#2a0f18] via-[#102b28] to-[#0b1f33] text-white hover:border-amber-300 transition-all flex flex-wrap items-center justify-between gap-4 cursor-pointer"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-amber-300 uppercase">
            <Snowflake className="w-3.5 h-3.5 text-sky-200" />
            <span>Christmas Week Special · Level 25</span>
          </div>
          <p className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
            <Gift className="w-4 h-4 text-red-400 shrink-0" />
            <span>{CHRISTMAS_LEVEL.title}</span>
          </p>
          <p className="text-xs text-slate-300">{CHRISTMAS_LEVEL.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= (stats.levelProgress[CHRISTMAS_LEVEL.id]?.stars ?? 0)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-600'
                }`}
              />
            ))}
          </div>
          <span className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-semibold group-hover:bg-amber-300 transition-colors whitespace-nowrap">
            Play Gift Level
          </span>
        </div>
      </button>

      {/* Active Variation Level Grid */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="font-display font-bold text-lg text-slate-950">
          {activeMeta.title}
        </p>
        <span className="font-mono text-xs text-slate-600 tabular-nums">
          {activeMeta.ruleLabel} · {activeStars}/{activeLevels.length * 3} stars
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {activeLevels.map((level) => {
          const progress = stats.levelProgress[level.id];
          const stars = progress?.stars ?? 0;
          const isBottom = selectedVariant === 'bottom';

          return (
            <button
              key={level.id}
              type="button"
              onClick={() => onSelectLevel(level)}
              className={`group text-left rounded-xl bg-white border border-slate-200 p-4 transition-all flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isBottom
                  ? 'hover:border-emerald-500 focus-visible:ring-emerald-600'
                  : 'hover:border-blue-500 focus-visible:ring-blue-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-500 tabular-nums">
                    {isBottom ? 'C' : 'L'}
                    {String(level.number).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isBottom ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {level.tag ?? level.difficulty}
                  </span>
                </div>

                <h3
                  className={`mt-2 font-display font-semibold text-base text-slate-950 transition-colors leading-snug ${
                    isBottom ? 'group-hover:text-emerald-700' : 'group-hover:text-blue-700'
                  }`}
                >
                  {level.title}
                </h3>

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
                  <ArrowRight
                    className={`w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-all ${
                      isBottom ? 'group-hover:text-emerald-700' : 'group-hover:text-blue-700'
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
