import { Routes } from '@angular/router';

import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard — Open API Explorer',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'explore',
        title: 'Explore APIs — Open API Explorer',
        loadComponent: () => import('./features/explorer/explorer.component').then((m) => m.ExplorerComponent),
      },
      {
        path: 'categories',
        title: 'Categories — Open API Explorer',
        loadComponent: () => import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'categories/:category',
        title: 'Category — Open API Explorer',
        loadComponent: () => import('./features/categories/category-page.component').then((m) => m.CategoryPageComponent),
      },
      {
        path: 'apis/:id',
        title: 'API Details — Open API Explorer',
        loadComponent: () => import('./features/api-details/api-details.component').then((m) => m.ApiDetailsComponent),
      },
      {
        path: 'playground',
        title: 'API Playground — Open API Explorer',
        loadComponent: () => import('./features/playground/playground.component').then((m) => m.PlaygroundComponent),
      },
      {
        path: 'playground/:apiId',
        title: 'API Playground — Open API Explorer',
        loadComponent: () => import('./features/playground/playground.component').then((m) => m.PlaygroundComponent),
      },
      {
        path: 'favorites',
        title: 'Favorites — Open API Explorer',
        loadComponent: () => import('./features/favorites/favorites.component').then((m) => m.FavoritesComponent),
      },
      {
        path: 'recent',
        title: 'Recently Viewed — Open API Explorer',
        loadComponent: () => import('./features/recent/recent.component').then((m) => m.RecentComponent),
      },
      {
        path: 'settings',
        title: 'Settings — Open API Explorer',
        loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
