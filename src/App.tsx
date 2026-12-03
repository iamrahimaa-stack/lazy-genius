import { useEffect, useState } from 'react';
import { GAMES } from './data/games';
import { GameTile } from './components/GameTile';
import { EmailTile } from './components/EmailTile';
import { HeartsBackground } from './components/HeartsBackground';
import { ThemeToggle } from './components/ThemeToggle';
import { removeBackground } from './utils/removeBackground';
import {
  applyThemeToDocument,
  readInitialTheme,
  saveThemePreference,
  type Theme,
} from './utils/theme';

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => readInitialTheme());
  const [processedLogos, setProcessedLogos] = useState<Record<string, string>>({});

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    let active = true;

    const gamesWithLogos = GAMES.filter((game) => Boolean(game.logo));

    gamesWithLogos.forEach(async (game) => {
      if (!game.logo) return;
      try {
        const result = await removeBackground(game.logo);
        if (active) {
          setProcessedLogos((prev) => ({ ...prev, [game.id]: result }));
        }
      } catch {
        if (active && game.logo) {
          setProcessedLogos((prev) => ({ ...prev, [game.id]: game.logo! }));
        }
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === 'light' ? 'dark' : 'light';
      saveThemePreference(next);
      return next;
    });
  };

  return (
    <div className="app-surface relative min-h-screen w-full px-4 pt-10 pb-20 sm:px-6 md:px-8 overflow-x-clip">
      <HeartsBackground />
      <ThemeToggle theme={theme} onToggle={handleToggleTheme} />

      <header className="relative z-10 max-w-[1200px] mx-auto text-center mb-10 sm:mb-12">
        <h1 className="font-display heading-outlined-shadow text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-balance">
          lazy genius
        </h1>
        <p className="mt-2.5 text-base sm:text-lg font-bold max-w-xl mx-auto">
          all (i think?) your daily wordle like games ;)
        </p>
      </header>

      <main className="relative z-10">
        <div className="games-grid" data-testid="games-grid">
          {GAMES.map((game) => (
            <GameTile
              key={game.id}
              game={game}
              processedLogo={game.logo ? processedLogos[game.id] : undefined}
              isLogoProcessing={Boolean(game.logo && !(game.id in processedLogos))}
            />
          ))}
          <EmailTile />
        </div>
      </main>
    </div>
  );
}
