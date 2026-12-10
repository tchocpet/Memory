import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GameSettingsService, type PlayerId } from '../../game-settings.service';

/** Represents a single card on the Memory board. */
interface GameCard {
  uid: number;
  imageUrl: string;
  isFlipped: boolean;
  isMatched: boolean;
}

/** Configures column count and maximum width of the card grid. */
interface BoardConfig {
  cols: number;
  maxWidth: string;
}

type EndScreenStep = 'none' | 'game-over' | 'winner';

const MATCH_DELAY_MS: number = 900;
const LAST_PAIR_DELAY_MS: number = 1000;
const GAME_OVER_SCREEN_DURATION_MS: number = 2600;
const SMALL_BOARD_CARDS: number = 16;
const SMALL_BOARD_MAX_WIDTH: string = '460px';
const LARGE_BOARD_MAX_WIDTH: string = '690px';
const DEFAULT_COLS: number = 4;

/**
 * Shuffles a deck with the Fisher-Yates algorithm and maps image URLs to GameCard items.
 */
function buildShuffledDeck(images: string[]): GameCard[] {
  const deck: GameCard[] = images.map((imageUrl: string, uid: number) => ({
    uid,
    imageUrl,
    isFlipped: false,
    isMatched: false,
  }));
  for (let currentIndex: number = deck.length - 1; currentIndex > 0; currentIndex--) {
    const randomIndex: number = Math.floor(Math.random() * (currentIndex + 1));
    [deck[currentIndex], deck[randomIndex]] = [deck[randomIndex], deck[currentIndex]];
  }
  return deck;
}

/**
 * Manages gameplay state, scores, card flips, endscreen status, and exit confirmation.
 */
@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game implements OnDestroy {
  private readonly router = inject(Router);
  protected readonly gameSettings = inject(GameSettingsService);
  private matchTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private gameOverDelayTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private winnerTransitionTimeoutId: ReturnType<typeof setTimeout> | null = null;

  protected readonly cards = signal<GameCard[]>([]);
  protected readonly blueScore = signal<number>(0);
  protected readonly orangeScore = signal<number>(0);
  protected readonly currentPlayer = signal<PlayerId>(this.getInitialPlayer());
  protected readonly isChecking = signal<boolean>(false);
  protected readonly isExitConfirmOpen = signal<boolean>(false);
  protected readonly endScreenStep = signal<EndScreenStep>('none');

  protected readonly boardSizeConfig = computed<BoardConfig>(() => this.computeBoardConfig());
  protected readonly isGameOver = computed<boolean>(() => this.endScreenStep() !== 'none');
  protected readonly winnerLabel = computed<string>(() => this.computeWinnerLabel());

  /** Initializes the game board when the component is created. */
  public constructor() {
    this.createBoard();
  }

  /** Clears pending timers when the component is destroyed. */
  public ngOnDestroy(): void {
    this.clearAllTimers();
  }

  /** Flips an eligible card and evaluates the selected pair if two cards are face up. */
  protected flipCard(card: GameCard): void {
    if (!this.canFlipCard(card)) {
      return;
    }
    this.updateCard(card.uid, true);
    this.checkSelectedCards();
  }

  /** Advances immediately from the Game Over score screen to the Winner screen. */
  protected advanceToWinnerScreen(): void {
    if (this.endScreenStep() !== 'game-over') {
      return;
    }
    this.clearEndScreenTimers();
    this.endScreenStep.set('winner');
  }

  /** Starts a new round with reset scores, turn state, and a freshly shuffled deck. */
  protected restartGame(): void {
    this.resetRoundState();
    this.createBoard();
  }

  /** Opens the exit confirmation dialog. */
  protected openExitConfirm(): void {
    this.isExitConfirmOpen.set(true);
  }

  /** Closes the exit confirmation dialog and resumes gameplay. */
  protected closeExitConfirm(): void {
    this.isExitConfirmOpen.set(false);
  }

  /** Aborts the current round and navigates back to the settings page. */
  protected confirmExitGame(): void {
    this.clearAllTimers();
    this.endScreenStep.set('none');
    this.isExitConfirmOpen.set(false);
    this.router.navigate(['/settings']);
  }

  private getInitialPlayer(): PlayerId {
    return this.gameSettings.selectedPlayer()?.id ?? 'blue';
  }

  private computeBoardConfig(): BoardConfig {
    const selectedSize = this.gameSettings.selectedBoardSize();
    const isSmallBoard: boolean = selectedSize?.size === SMALL_BOARD_CARDS;
    return {
      cols: selectedSize?.cols ?? DEFAULT_COLS,
      maxWidth: isSmallBoard ? SMALL_BOARD_MAX_WIDTH : LARGE_BOARD_MAX_WIDTH,
    };
  }

  private areAllCardsMatched(): boolean {
    const currentCards: GameCard[] = this.cards();
    return currentCards.length > 0 && currentCards.every((card: GameCard) => card.isMatched);
  }

  private computeWinnerLabel(): string {
    const blue: number = this.blueScore();
    const orange: number = this.orangeScore();
    if (blue === orange) {
      return 'It is a draw!';
    }
    return blue > orange ? 'Blue wins!' : 'Orange wins!';
  }

  private canFlipCard(card: GameCard): boolean {
    return !this.isChecking() && !card.isFlipped && !card.isMatched;
  }

  private resetRoundState(): void {
    this.clearAllTimers();
    this.blueScore.set(0);
    this.orangeScore.set(0);
    this.currentPlayer.set(this.getInitialPlayer());
    this.isChecking.set(false);
    this.isExitConfirmOpen.set(false);
    this.endScreenStep.set('none');
  }

  private createBoard(): void {
    const selectedSize = this.gameSettings.selectedBoardSize();
    if (!selectedSize) {
      this.router.navigate(['/settings']);
      return;
    }
    const pairCount: number = selectedSize.size / 2;
    const images: string[] = this.gameSettings.allCards().slice(0, pairCount);
    this.cards.set(buildShuffledDeck([...images, ...images]));
  }

  private checkSelectedCards(): void {
    const selected: GameCard[] = this.cards().filter(
      (card: GameCard) => card.isFlipped && !card.isMatched,
    );
    if (selected.length !== 2) {
      return;
    }
    this.isChecking.set(true);
    this.resolvePair(selected[0], selected[1]);
  }

  private resolvePair(first: GameCard, second: GameCard): void {
    if (first.imageUrl === second.imageUrl) {
      this.handleMatch(first.uid, second.uid);
      return;
    }
    this.scheduleMismatch();
  }

  private handleMatch(firstId: number, secondId: number): void {
    this.updateCard(firstId, true, true);
    this.updateCard(secondId, true, true);
    this.incrementCurrentPlayerScore();

    if (this.areAllCardsMatched()) {
      this.scheduleGameOverSequence();
      return;
    }

    this.isChecking.set(false);
  }

  private scheduleGameOverSequence(): void {
    this.clearEndScreenTimers();
    this.gameOverDelayTimeoutId = setTimeout(() => {
      this.gameOverDelayTimeoutId = null;
      this.endScreenStep.set('game-over');

      this.winnerTransitionTimeoutId = setTimeout(() => {
        this.winnerTransitionTimeoutId = null;
        this.endScreenStep.set('winner');
      }, GAME_OVER_SCREEN_DURATION_MS);
    }, LAST_PAIR_DELAY_MS);
  }

  private scheduleMismatch(): void {
    this.clearMatchTimeout();
    this.matchTimeoutId = setTimeout(() => {
      this.matchTimeoutId = null;
      this.hideUnmatchedCards();
      this.switchTurn();
    }, MATCH_DELAY_MS);
  }

  private hideUnmatchedCards(): void {
    this.cards.update((cards: GameCard[]) =>
      cards.map((card: GameCard) => ({ ...card, isFlipped: card.isMatched })),
    );
  }

  private updateCard(uid: number, isFlipped: boolean, isMatched: boolean = false): void {
    this.cards.update((cards: GameCard[]) =>
      cards.map((card: GameCard) => (card.uid === uid ? { ...card, isFlipped, isMatched } : card)),
    );
  }

  private incrementCurrentPlayerScore(): void {
    if (this.currentPlayer() === 'blue') {
      this.blueScore.update((score: number) => score + 1);
      return;
    }
    this.orangeScore.update((score: number) => score + 1);
  }

  private switchTurn(): void {
    this.currentPlayer.update((player: PlayerId) => (player === 'blue' ? 'orange' : 'blue'));
    this.isChecking.set(false);
  }

  private clearMatchTimeout(): void {
    if (this.matchTimeoutId !== null) {
      clearTimeout(this.matchTimeoutId);
      this.matchTimeoutId = null;
    }
  }

  private clearEndScreenTimers(): void {
    if (this.gameOverDelayTimeoutId !== null) {
      clearTimeout(this.gameOverDelayTimeoutId);
      this.gameOverDelayTimeoutId = null;
    }
    if (this.winnerTransitionTimeoutId !== null) {
      clearTimeout(this.winnerTransitionTimeoutId);
      this.winnerTransitionTimeoutId = null;
    }
  }

  private clearAllTimers(): void {
    this.clearMatchTimeout();
    this.clearEndScreenTimers();
  }
}
