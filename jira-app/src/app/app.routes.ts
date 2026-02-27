import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () => import('./components/board/board.component').then(m => m.BoardComponent) },
  { path: 'board', loadComponent: () => import('./components/board/board.component').then(m => m.BoardComponent) },
  { path: '**', loadComponent: () => import('./components/board/board.component').then(m => m.BoardComponent) }
];