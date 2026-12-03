import { useState } from 'react';
import type { GameEntry } from '../data/games';
import {
  getEmojiVariant,
  getGoogleFaviconUrl,
  getInitialLetter,
} from '../utils/tileUtils';

interface GameTileProps {
  game: GameEntry;
  processedLogo?: string;
  isLogoProcessing?: boolean;
}

export function GameTile({ game, processedLogo, isLogoProcessing }: GameTileProps) {
  const [imgError, setImgError] = useState(false);

  const initial = getInitialLetter(game.name);
  const emojiVariant = game.emoji ? getEmojiVariant(game.emoji) : null;

  // Resolution order: (a) processed local logo if present, (b) Google favicon service, (c) letter circle fallback
  const imageSrc = game.logo ? processedLogo : getGoogleFaviconUrl(game.url);
  const showFallbackCircle = Boolean(isLogoProcessing || imgError || (game.logo && !imageSrc));

  return (
    <div className="tile-slot">
      <a
        href={game.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={game.name}
        className="glass-tile group flex flex-col items-center justify-start pt-2.5 sm:pt-3.5 px-2 pb-2 gap-1.5 sm:gap-2 overflow-hidden select-none"
      >
        <div className="pointer-events-none w-[54px] h-[54px] sm:w-[72px] sm:h-[72px] shrink-0 flex items-center justify-center">
          {showFallbackCircle ? (
            <span
              aria-hidden="true"
              style={{
                backgroundColor: 'var(--ink)',
                color: 'var(--bg)',
                WebkitTextStroke: '0px',
              }}
              className="w-[54px] h-[54px] sm:w-[72px] sm:h-[72px] rounded-full flex items-center justify-center text-2xl font-extrabold"
            >
              {initial}
            </span>
          ) : game.logo ? (
            <img
              src={imageSrc}
              alt={`${game.name} logo`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-[54px] h-[54px] sm:w-[72px] sm:h-[72px] object-contain"
            />
          ) : game.emoji ? (
            emojiVariant === 'single' ? (
              <span
                aria-hidden="true"
                className="text-[42px] sm:text-[56px] leading-none whitespace-nowrap"
              >
                {game.emoji}
              </span>
            ) : emojiVariant === 'pair' ? (
              <span
                aria-hidden="true"
                className="text-[26px] sm:text-[34px] leading-none whitespace-nowrap tracking-[1px]"
              >
                {game.emoji}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="text-[14px] sm:text-[20px] leading-none whitespace-nowrap tracking-[1px]"
              >
                {game.emoji}
              </span>
            )
          ) : (
            <img
              src={imageSrc}
              alt={`${game.name} logo`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-[54px] h-[54px] sm:w-[72px] sm:h-[72px] object-contain"
            />
          )}
        </div>

        <span className="glass-tile-title pointer-events-none">
          {game.name}
        </span>
      </a>
    </div>
  );
}
