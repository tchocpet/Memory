import { Component, computed, inject, signal, type Signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  BOARD_SIZES,
  GameSettingsService,
  PLAYERS,
  THEMES,
  type BoardSizeOption,
  type PlayerOption,
  type ThemeOption,
} from '../../game-settings.service';

/**
 * Handles selection of theme, player color, and board size before starting a game.
 */
@Component({
  selector: 'app-settings',
  imports: [],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly router = inject(Router);
  protected readonly gameSettings = inject(GameSettingsService);
  protected readonly players: readonly PlayerOption[] = PLAYERS;
  protected readonly boardSizes: readonly BoardSizeOption[] = BOARD_SIZES;
  protected readonly themes: readonly ThemeOption[] = THEMES;
  protected hasSelectedTheme: boolean = false;
  protected readonly hoveredTheme = signal<ThemeOption | null>(null);
  protected readonly previewTheme: Signal<ThemeOption> = computed<ThemeOption>(
    (): ThemeOption => this.hoveredTheme() ?? this.gameSettings.selectedTheme(),
  );

  /** Stores the selected player for the upcoming round. */
  protected selectPlayer(player: PlayerOption): void {
    this.gameSettings.selectedPlayer.set(player);
  }

  /** Stores the selected board size for the upcoming round. */
  protected selectBoardSize(size: BoardSizeOption): void {
    this.gameSettings.selectedBoardSize.set(size);
  }

  /** Selects the active theme and marks theme selection as confirmed. */
  protected selectTheme(theme: ThemeOption): void {
    this.hasSelectedTheme = true;
    this.gameSettings.selectedTheme.set(theme);
  }

  /** Updates the theme shown in the preview while hovering. */
  protected setHoveredTheme(theme: ThemeOption | null): void {
    this.hoveredTheme.set(theme);
  }

  /** Navigates to the game board view. */
  protected startGame(): void {
    this.router.navigate(['/game']);
  }
}
