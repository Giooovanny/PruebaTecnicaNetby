import { Routes } from '@angular/router';

export const CLIENTE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./cliente-list/cliente-list').then(m => m.ClienteListComponent)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./cliente-form/cliente-form').then(m => m.ClienteFormComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./cliente-form/cliente-form').then(m => m.ClienteFormComponent)
  }
];
