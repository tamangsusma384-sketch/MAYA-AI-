import React, { useState } from 'react';
import {
  ACCESSORIES,
  BACKGROUNDS,
  COLOR_TINTS,
  HAIRSTYLES,
  OUTFIT_CATALOG,
  POSES,
} from '../data/catalog';
import { AvatarState } from '../types/maya';

interface MayaAvatarStageProps {
  avatar: AvatarState;
  isSpeaking?: boolean;
  isListening?: boolean;
  aspect?: 'portrait' | 'square' | 'compact';
  caption?: string;
  subCaption?: string;
  className?: string;
}

export const MayaAvatarStage: React.FC<MayaAvatarStageProps> = ({
  avatar,
  isSpeaking = false,
  isListening = false,
  aspect = 'portrait',
  caption,
  subCaption,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const outfit =
    OUTFIT_CATALOG.find((o) => o.id === avatar.outfitId) ?? OUTFIT_CATALOG[0];
  const tint =
    COLOR_TINTS.find((t) => t.id === avatar.colorTint) ?? COLOR_TINTS[0];
  const hair =
    HAIRSTYLES.find((h) => h.id === avatar.hairstyle) ?? HAIRSTYLES[0];
  const accessory =
    ACCESSORIES.find((a) => a.id === avatar.accessory) ?? ACCESSORIES[0];
  const bg =
    BACKGROUNDS.find((b) => b.id === avatar.background) ?? BACKGROUNDS[0];
  const pose = POSES.find((p) => p.id === avatar.pose) ?? POSES[0];

  const combinedFilter = [outfit.filterPreset, tint.cssFilter, hair.extraFilter]
    .filter(Boolean)
    .join(' ');

  const aspectClass =
    aspect === 'square'
      ? 'aspect-square'
      : aspect === 'compact'
        ? 'aspect-[4/5]'
        : 'aspect-[3/4]';

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${bg.wrapperClass} ring-2 ${accessory.ringClass} ${aspectClass} ${className}`}
    >
      {/* Speaking subtle ring only when actually speaking or listening */}
      {(isSpeaking || isListening) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 rounded-3xl ring-4 ${
            isSpeaking ? 'ring-[#8B2D47]/70 maya-speak-ring' : 'ring-[#B8843F]/70 maya-speak-ring'
          }`}
        />
      )}

      {/* Portrait container with pose & breathing motion */}
      <div className="absolute inset-0 overflow-hidden">
        {!imgFailed ? (
          <img
            key={outfit.imageUrl}
            src={outfit.imageUrl}
            alt={`Maya wearing ${outfit.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{
              filter: combinedFilter,
              objectPosition: hair.cropOrigin,
              transform: pose.transform,
            }}
            className="h-full w-full object-cover transition-transform duration-500 ease-out maya-breathe"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#231B18]">
            <span className="font-display text-4xl font-semibold">M</span>
            <p className="mt-2 text-sm font-medium">{outfit.name}</p>
            <p className="mt-1 text-xs text-[#6C5F58]">{outfit.subtitle}</p>
          </div>
        )}
      </div>

      {/* Subtle tinted atmosphere overlay for color & background harmony */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-30"
        style={{ backgroundColor: tint.swatch }}
      />

      {/* Measured contrast scrim when caption is shown */}
      {(caption || subCaption) && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-t ${bg.scrimClass}`}
          />
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 text-white">
            {caption && (
              <p className="font-display text-lg sm:text-xl font-semibold leading-tight tracking-tight">
                {caption}
              </p>
            )}
            {subCaption && (
              <p className="mt-1 text-xs text-white/85 truncate">{subCaption}</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
