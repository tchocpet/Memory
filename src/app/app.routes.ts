import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Settings } from './pages/settings/settings';
import { Game } from './pages/game/game';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'settings',
    component: Settings,
  },
  {
    path: 'game',
    component: Game,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
