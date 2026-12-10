import { Injectable, computed, signal, type Signal } from '@angular/core';

export type ThemeId = 'code-vibes-theme' | 'gaming-theme' | 'da-projects-theme' | 'foods-theme';
export type PlayerId = 'blue' | 'orange';
export type BoardSize = 16 | 24 | 36;

/** Describes a selectable game theme and its preview image asset. */
export interface ThemeOption {
  id: ThemeId;
  label: string;
  navLabel: string;
  preview: string;
}

/** Describes a selectable player option. */
export interface PlayerOption {
  id: PlayerId;
  label: string;
}

/** Describes a board size option with grid dimensions. */
export interface BoardSizeOption {
  size: BoardSize;
  label: string;
  navLabel: string;
  cols: number;
  rows: number;
}

const TOTAL_THEME_CARDS: number = 18;

export const THEMES: readonly ThemeOption[] = [
  {
    id: 'code-vibes-theme',
    label: 'Code vibes theme',
    navLabel: 'Code vibes',
    preview: 'assets/images/code-vibes-theme/theme-preview.svg',
  },
  {
    id: 'gaming-theme',
    label: 'Gaming theme',
    navLabel: 'Gaming',
    preview: 'assets/images/gaming-theme/theme-preview.svg',
  },
  {
    id: 'da-projects-theme',
    label: 'DA Projects theme',
    navLabel: 'DA Projects',
    preview: 'assets/images/da-projects-theme/theme-preview.svg',
  },
  {
    id: 'foods-theme',
    label: 'Foods theme',
    navLabel: 'Foods',
    preview: 'assets/images/foods-theme/theme-preview.svg',
  },
];

export const PLAYERS: readonly PlayerOption[] = [
  { id: 'blue', label: 'Blue' },
  { id: 'orange', label: 'Orange' },
];

export const BOARD_SIZES: readonly BoardSizeOption[] = [
  {
    size: 16,
    label: '16 cards',
    navLabel: 'Board-16 Cards',
    cols: 4,
    rows: 4,
  },
  {
    size: 24,
    label: '24 cards',
    navLabel: 'Board-24 Cards',
    cols: 6,
    rows: 4,
  },
  {
    size: 36,
    label: '36 cards',
    navLabel: 'Board-36 Cards',
    cols: 6,
    rows: 6,
  },
];

/**
 * Stores selected game settings and derives theme-specific asset paths.
 */
@Injectable({
  providedIn: 'root',
})
export class GameSettingsService {
  public readonly selectedTheme = signal<ThemeOption>(THEMES[0]);
  public readonly selectedPlayer = signal<PlayerOption | null>(null);
  public readonly selectedBoardSize = signal<BoardSizeOption | null>(null);

  /** Returns the asset folder name for the currently selected theme. */
  public readonly themeFolder: Signal<ThemeId> = computed<ThemeId>(
    (): ThemeId => this.selectedTheme().id,
  );

  /** Returns the card back image path for the active theme. */
  public readonly cardBackUrl: Signal<string> = computed<string>(
    (): string => `assets/images/${this.themeFolder()}/card-back.svg`,
  );

  /** Returns all 18 card image paths for the active theme. */
  public readonly allCards: Signal<string[]> = computed<string[]>((): string[] =>
    Array.from(
      { length: TOTAL_THEME_CARDS },
      (_: unknown, index: number): string =>
        `assets/images/${this.themeFolder()}/card-${index + 1}.svg`,
    ),
  );

  /** Returns the player icon path for the currently selected player, or null. */
  public readonly playerImageUrl: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const player: PlayerOption | null = this.selectedPlayer();
      return player ? `assets/images/${this.themeFolder()}/player-${player.id}.svg` : null;
    },
  );

  /** Returns the win icon path for the currently selected player, or null. */
  public readonly winImageUrl: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const player: PlayerOption | null = this.selectedPlayer();
      return player ? `assets/images/${this.themeFolder()}/win-${player.id}.svg` : null;
    },
  );

  /** Returns the player icon path for a given player in the active theme. */
  public playerIconUrl(playerId: PlayerId): string {
    return `assets/images/${this.themeFolder()}/player-${playerId}.svg`;
  }

  /** Returns the win icon path for a given player in the active theme. */
  public winIconUrl(playerId: PlayerId): string {
    return `assets/images/${this.themeFolder()}/win-${playerId}.svg`;
  }

  /** Returns the confetti image URL for the winner screen. */
  public winnerConfettiUrl(): string {
    return 'assets/images/confetti.svg';
  }

  /** Returns the theme-specific winner graphic (trophy or player figure). */
  public winnerIconUrl(winner: PlayerId): string {
    return this.winIconUrl(winner);
  }
}
