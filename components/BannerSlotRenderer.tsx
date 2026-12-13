'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  BANNERS_UPDATED_EVENT,
  BANNER_SIZE_PRESETS,
  doesBannerMatchPage,
  loadStoredBanners,
  resolvePageKeyFromPathname,
  type BannerPageTarget,
  type BannerSlotConfig,
} from '@/lib/banners-schema';

interface BannerSlotRendererProps {
  children: ReactNode;
  pathname: string | null;
  bannersOverride?: BannerSlotConfig[];
  pageKeyOverride?: Exclude<BannerPageTarget, 'all'>;
  isPreview?: boolean;
  selectedBannerId?: string | null;
  onSelectBanner?: (id: string) => void;
}

function getSizeSpec(banner: BannerSlotConfig) {
  return (
    BANNER_SIZE_PRESETS.find((s) => s.id === banner.sizePreset) ??
    BANNER_SIZE_PRESETS[0]
  );
}

function LiveAdsenseUnit({ banner }: { banner: BannerSlotConfig }) {
  const size = getSizeSpec(banner);

  useEffect(() => {
    try {
      const win = window as unknown as { adsbygoogle?: unknown[] };
      if (win.adsbygoogle) {
        win.adsbygoogle.push({});
      }
    } catch {
      // AdSense script not loaded yet
    }
  }, [banner.adsenseClient, banner.adsenseSlot]);

  return (
    <div
      style={{
        minHeight: `${size.minHeight}px`,
        maxWidth: `${size.maxWidth}px`,
      }}
      className="mx-auto flex w-full items-center justify-center overflow-hidden border border-stone-rule/80 bg-limestone/60"
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block', minHeight: `${size.minHeight}px` }}
        data-ad-client={banner.adsenseClient || 'ca-pub-0000000000000000'}
        data-ad-slot={banner.adsenseSlot || ''}
        data-ad-format={banner.adsenseFormat || 'auto'}
        data-full-width-responsive="true"
      />
    </div>
  );
}

function SingleBannerCard({
  banner,
  isPreview,
  isSelected,
  onSelectBanner,
}: {
  banner: BannerSlotConfig;
  isPreview: boolean;
  isSelected: boolean;
  onSelectBanner?: (id: string) => void;
}) {
  const size = getSizeSpec(banner);
  const isRail = banner.position === 'left' || banner.position === 'right';

  const wrapperClasses = `w-full transition-all ${
    isPreview
      ? `cursor-pointer ${
          isSelected
            ? 'ring-2 ring-forest ring-offset-2'
            : 'hover:ring-2 hover:ring-sky-jersey'
        }`
      : ''
  }`;

  const handleSelect = isPreview
    ? (e: React.MouseEvent) => {
        e.stopPropagation();
        onSelectBanner?.(banner.id);
      }
    : undefined;

  return (
    <div className={wrapperClasses} onClick={handleSelect}>
      {banner.showAdLabel && (
        <div className="mb-1 text-center font-mono text-[9px] uppercase tracking-widest text-ink-muted">
          {banner.type === 'adsense' ? 'Advertisement' : 'Sponsored Partner'}
        </div>
      )}

      {banner.type === 'adsense' ? (
        isPreview ? (
          <div
            style={{
              minHeight: `${isRail ? 380 : size.minHeight}px`,
              maxWidth: `${size.maxWidth}px`,
            }}
            className="mx-auto flex w-full flex-col items-center justify-center gap-1 border-2 border-dashed border-sky-border bg-sky-soft/75 px-3 py-4 text-center"
          >
            <span className="rounded bg-forest px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
              Google AdSense
            </span>
            <span className="text-xs font-bold text-ink">{banner.name}</span>
            <span className="font-mono text-[10px] text-ink-muted">
              {size.dimensions} · Slot: {banner.adsenseSlot || 'Not set'}
            </span>
          </div>
        ) : (
          <LiveAdsenseUnit banner={banner} />
        )
      ) : banner.imageUrl ? (
        <div
          style={{ maxWidth: `${size.maxWidth}px` }}
          className="mx-auto w-full overflow-hidden border border-stone-rule bg-white"
        >
          {banner.linkUrl && !isPreview ? (
            <a
              href={banner.linkUrl}
              target={banner.linkUrl.startsWith('http') ? '_blank' : undefined}
              rel="sponsored noopener noreferrer"
              className="block w-full"
            >
              <img
                src={banner.imageUrl}
                alt={banner.altText || banner.name}
                className={`w-full object-cover ${
                  isRail ? 'max-h-[600px]' : 'max-h-[160px]'
                }`}
              />
            </a>
          ) : (
            <img
              src={banner.imageUrl}
              alt={banner.altText || banner.name}
              className={`w-full object-cover ${
                isRail ? 'max-h-[600px]' : 'max-h-[160px]'
              }`}
            />
          )}
        </div>
      ) : isPreview ? (
        <div
          style={{
            minHeight: `${isRail ? 320 : 90}px`,
            maxWidth: `${size.maxWidth}px`,
          }}
          className="mx-auto flex w-full flex-col items-center justify-center gap-1 border-2 border-dashed border-sky-border bg-limestone px-3 py-4 text-center"
        >
          <span className="text-xs font-bold text-forest">{banner.name}</span>
          <span className="text-[11px] text-ink-muted">
            Upload your affiliate banner image in the left panel
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default function BannerSlotRenderer({
  children,
  pathname,
  bannersOverride,
  pageKeyOverride,
  isPreview = false,
  selectedBannerId = null,
  onSelectBanner,
}: BannerSlotRendererProps) {
  const [storedBanners, setStoredBanners] = useState<BannerSlotConfig[]>([]);

  useEffect(() => {
    if (bannersOverride) return;
    const sync = () => setStoredBanners(loadStoredBanners());
    sync();
    window.addEventListener(BANNERS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BANNERS_UPDATED_EVENT, sync);
  }, [bannersOverride]);

  const activeBanners = bannersOverride ?? storedBanners;
  const pageKey = pageKeyOverride ?? resolvePageKeyFromPathname(pathname);
  const matching = activeBanners.filter((b) => doesBannerMatchPage(b, pageKey));

  const topBanners = matching.filter((b) => b.position === 'top');
  const leftBanners = matching.filter((b) => b.position === 'left');
  const rightBanners = matching.filter((b) => b.position === 'right');
  const bottomBanners = matching.filter((b) => b.position === 'bottom');

  const hasRails = leftBanners.length > 0 || rightBanners.length > 0;

  return (
    <div className="@container w-full bg-white">
      {/* TOP BANNER ZONE */}
      {topBanners.length > 0 && (
        <div className="border-b border-stone-rule bg-limestone/40 px-4 py-3">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3">
            {topBanners.map((banner) => (
              <SingleBannerCard
                key={banner.id}
                banner={banner}
                isPreview={isPreview}
                isSelected={selectedBannerId === banner.id}
                onSelectBanner={onSelectBanner}
              />
            ))}
          </div>
        </div>
      )}

      {/* CENTER CONTENT + OPTIONAL LEFT / RIGHT STICKY RAILS */}
      {hasRails ? (
        <div className="mx-auto flex w-full max-w-[1560px] items-start justify-center gap-4 px-2 @xl:px-4">
          {leftBanners.length > 0 && (
            <aside
              aria-label="Left advertisement rail"
              className="hidden w-[164px] shrink-0 py-6 @xl:block"
            >
              <div className="sticky top-24 flex flex-col gap-4">
                {leftBanners.map((banner) => (
                  <SingleBannerCard
                    key={banner.id}
                    banner={banner}
                    isPreview={isPreview}
                    isSelected={selectedBannerId === banner.id}
                    onSelectBanner={onSelectBanner}
                  />
                ))}
              </div>
            </aside>
          )}

          <div className="min-w-0 flex-1">{children}</div>

          {rightBanners.length > 0 && (
            <aside
              aria-label="Right advertisement rail"
              className="hidden w-[164px] shrink-0 py-6 @xl:block"
            >
              <div className="sticky top-24 flex flex-col gap-4">
                {rightBanners.map((banner) => (
                  <SingleBannerCard
                    key={banner.id}
                    banner={banner}
                    isPreview={isPreview}
                    isSelected={selectedBannerId === banner.id}
                    onSelectBanner={onSelectBanner}
                  />
                ))}
              </div>
            </aside>
          )}
        </div>
      ) : (
        children
      )}

      {/* BOTTOM BANNER ZONE */}
      {bottomBanners.length > 0 && (
        <div className="border-t border-stone-rule bg-limestone/40 px-4 py-4">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3">
            {bottomBanners.map((banner) => (
              <SingleBannerCard
                key={banner.id}
                banner={banner}
                isPreview={isPreview}
                isSelected={selectedBannerId === banner.id}
                onSelectBanner={onSelectBanner}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}