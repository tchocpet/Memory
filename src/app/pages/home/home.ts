import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Displays the landing screen and navigates to the game settings page.
 */
@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);

  /** Navigates to the settings page. */
  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
