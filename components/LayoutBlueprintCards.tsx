'use client';

import { motion } from 'motion/react';
import {
  HOMEPAGE_RECIPES,
  LAYOUT_PRESETS,
  type BlockLayoutTemplate,
  type HomepageRecipe,
} from '@/lib/homepage-layout-schema';

function MiniWireframe({
  layout,
  active,
}: {
  layout: BlockLayoutTemplate;
  active: boolean;
}) {
  const accent = active ? '#3898EC' : '#6CABDD';
  const soft = active ? '#CFE8FA' : '#E2EEF8';
  const dark = active ? '#1D5F8A' : '#94A3B8';

  if (layout === 'top-stories-hero') {
    return (
      <div className="grid h-12 w-full grid-cols-12 gap-1 p-1">
        <div className="col-span-8 flex flex-col gap-1">
          <motion.div
            animate={active ? { scale: [1, 1.02, 1] } : undefined}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-6 rounded-[2px]"
            style={{ backgroundColor: accent }}
          />
          <div className="grid grid-cols-2 gap-1">
            <div className="h-3 rounded-[2px]" style={{ backgroundColor: soft }} />
            <div className="h-3 rounded-[2px]" style={{ backgroundColor: soft }} />
          </div>
        </div>
        <div className="col-span-4 flex flex-col justify-between gap-0.5">
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: dark }} />
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
        </div>
      </div>
    );
  }

  if (layout === 'sidebar-feed') {
    return (
      <div className="grid h-12 w-full grid-cols-12 gap-1.5 p-1">
        <div className="col-span-8 flex flex-col justify-between gap-1">
          <div className="flex gap-1">
            <div className="h-1.5 w-4 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-1.5 w-4 rounded-full" style={{ backgroundColor: soft }} />
            <div className="h-1.5 w-4 rounded-full" style={{ backgroundColor: soft }} />
          </div>
          <div className="h-2.5 rounded-[2px]" style={{ backgroundColor: soft }} />
          <div className="h-2.5 rounded-[2px]" style={{ backgroundColor: soft }} />
          <div className="h-2 rounded-[2px]" style={{ backgroundColor: soft }} />
        </div>
        <motion.div
          animate={active ? { y: [0, -2, 0] } : undefined}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="col-span-4 flex flex-col gap-1 rounded-[2px] border p-1"
          style={{ borderColor: accent, backgroundColor: '#F4F9FD' }}
        >
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: accent }} />
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
        </motion.div>
      </div>
    );
  }

  if (layout === 'bento-grid') {
    return (
      <div className="grid h-12 w-full grid-cols-12 gap-1 p-1">
        <motion.div
          animate={active ? { opacity: [0.9, 1, 0.9] } : undefined}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="col-span-6 h-full rounded-[2px]"
          style={{ backgroundColor: accent }}
        />
        <div className="col-span-6 flex flex-col gap-1">
          <div className="h-4.5 rounded-[2px]" style={{ backgroundColor: dark }} />
          <div className="grid flex-1 grid-cols-2 gap-1">
            <div className="rounded-[2px]" style={{ backgroundColor: soft }} />
            <div className="rounded-[2px]" style={{ backgroundColor: soft }} />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'compact-list') {
    return (
      <div className="grid h-12 w-full grid-cols-2 gap-1.5 p-1">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="h-4 w-5 shrink-0 rounded-[2px]" style={{ backgroundColor: accent }} />
            <div className="flex flex-1 flex-col gap-0.5">
              <div className="h-1.5 rounded-[1px]" style={{ backgroundColor: dark }} />
              <div className="h-1 w-2/3 rounded-[1px]" style={{ backgroundColor: soft }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (layout === 'three-column-grid') {
    return (
      <div className="grid h-12 w-full grid-cols-3 gap-1.5 p-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="h-6 rounded-[2px]" style={{ backgroundColor: accent }} />
            <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          </div>
        ))}
      </div>
    );
  }

  if (layout === 'trending-strip') {
    return (
      <div className="grid h-12 w-full grid-cols-5 gap-1 p-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="h-6 rounded-[2px]" style={{ backgroundColor: accent }} />
            <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          </div>
        ))}
      </div>
    );
  }

  if (layout === 'featured-series') {
    return (
      <div className="flex h-12 w-full flex-col gap-1 p-1">
        <div className="grid h-6 grid-cols-12 gap-1">
          <div className="col-span-8 rounded-[2px]" style={{ backgroundColor: accent }} />
          <div className="col-span-4 rounded-[2px]" style={{ backgroundColor: dark }} />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1">
          <div className="rounded-[2px]" style={{ backgroundColor: soft }} />
          <div className="rounded-[2px]" style={{ backgroundColor: soft }} />
          <div className="rounded-[2px]" style={{ backgroundColor: soft }} />
        </div>
      </div>
    );
  }

  if (layout === 'category-spotlight') {
    return (
      <div className="grid h-12 w-full grid-cols-12 gap-1.5 p-1">
        <div className="col-span-7 rounded-[2px]" style={{ backgroundColor: accent }} />
        <div className="col-span-5 flex flex-col justify-between gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          ))}
        </div>
      </div>
    );
  }

  if (layout === 'deals-strip') {
    return (
      <div className="grid h-12 w-full grid-cols-4 gap-1 p-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-[2px] border p-1"
            style={{ borderColor: accent }}
          >
            <div className="h-1.5 w-2/3 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-2 rounded-[1px]" style={{ backgroundColor: soft }} />
          </div>
        ))}
      </div>
    );
  }

  if (layout === 'mission-split') {
    return (
      <div className="grid h-12 w-full grid-cols-2 gap-1.5 p-1">
        <div className="rounded-[2px] border p-1" style={{ borderColor: accent }}>
          <div className="h-2 w-1/2 rounded-[1px]" style={{ backgroundColor: dark }} />
          <div className="mt-1 h-4 rounded-[1px]" style={{ backgroundColor: soft }} />
        </div>
        <div className="rounded-[2px] border p-1" style={{ borderColor: accent }}>
          <div className="h-2 w-1/2 rounded-[1px]" style={{ backgroundColor: dark }} />
          <div className="mt-1 h-4 rounded-[1px]" style={{ backgroundColor: soft }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-12 w-full items-center justify-center p-1">
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-[2px]"
        style={{ backgroundColor: accent }}
      >
        <div className="h-1.5 w-1/2 rounded-full bg-white/80" />
        <div className="h-2.5 w-2/3 rounded-[2px] bg-white/95" />
      </div>
    </div>
  );
}

export function SectionLayoutBlueprintGrid({
  value,
  onChange,
}: {
  value: BlockLayoutTemplate;
  onChange: (next: BlockLayoutTemplate) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {LAYOUT_PRESETS.map((preset) => {
        const active = preset.id === value;
        return (
          <motion.button
            key={preset.id}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={() => onChange(preset.id)}
            className={`flex flex-col overflow-hidden border text-left transition-colors ${
              active
                ? 'border-forest bg-sky-soft/75 ring-1 ring-forest'
                : 'border-stone-rule bg-white hover:border-sky-border'
            }`}
          >
            <div className="w-full border-b border-stone-rule/70 bg-white">
              <MiniWireframe layout={preset.id} active={active} />
            </div>
            <div className="p-2">
              <div className="line-clamp-1 text-[11px] font-bold text-ink">
                {preset.name}
              </div>
              <div className="mt-0.5 font-mono text-[9px] font-semibold text-forest">
                {preset.badge}
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

export function RecipeBlueprintPicker({
  activeRecipeId = null,
  onSelectRecipe,
}: {
  activeRecipeId?: HomepageRecipe['id'] | null;
  onSelectRecipe: (recipeId: HomepageRecipe['id']) => void;
}) {
  return (
    <div className="space-y-2">
      {HOMEPAGE_RECIPES.map((recipe) => {
        const isActive = activeRecipeId === recipe.id;
        return (
          <motion.button
            key={recipe.id}
            type="button"
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.15 }}
            onClick={() => onSelectRecipe(recipe.id)}
            className={`group flex w-full flex-col gap-2 border p-2.5 text-left transition-colors ${
              isActive
                ? 'border-forest bg-sky-soft/80 ring-1 ring-forest'
                : 'border-stone-rule bg-white hover:border-forest hover:bg-sky-soft/50'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink group-hover:text-forest">
                {recipe.name}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                  isActive
                    ? 'bg-forest text-white'
                    : 'bg-sky-soft text-forest'
                }`}
              >
                {isActive ? 'Active' : recipe.badge}
              </span>
            </div>

            <div className="w-full rounded-[2px] border border-stone-rule/70 bg-limestone/40 p-1">
              {recipe.id === 'compact-sidebar' ? (
                <MiniWireframe layout="sidebar-feed" active />
              ) : recipe.id === 'bento-magazine' ? (
                <MiniWireframe layout="bento-grid" active />
              ) : recipe.id === 'creator-grid' ? (
                <MiniWireframe layout="three-column-grid" active />
              ) : (
                <MiniWireframe layout="top-stories-hero" active />
              )}
            </div>

            <p className="text-[10px] leading-snug text-ink-muted">
              {recipe.description}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}