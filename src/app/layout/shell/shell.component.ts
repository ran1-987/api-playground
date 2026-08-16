import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { AppDrawerComponent } from '../../shared/ui/drawer/drawer.component';

/** Application shell: fixed sidebar on desktop, drawer on mobile. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, SidebarComponent, NavbarComponent, FooterComponent, AppDrawerComponent],
  template: `
    <div class="min-h-screen bg-background text-foreground">
      <aside class="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-sidebar-bg lg:block">
        <app-sidebar />
      </aside>

      <div class="flex min-h-screen flex-col lg:pl-64">
        <app-navbar (menuClicked)="drawerOpen.set(true)" />
        <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <router-outlet />
        </main>
        <app-footer />
      </div>
    </div>

    <app-drawer [open]="drawerOpen()" side="left" width="w-72" (closeRequested)="drawerOpen.set(false)">
      <app-sidebar (navigated)="drawerOpen.set(false)" />
    </app-drawer>
  `,
})
export class ShellComponent {
  protected readonly drawerOpen = signal(false);

  private readonly router = inject(Router);

  constructor() {
    this.router.events.subscribe(() => {
      this.drawerOpen.set(false);
    });
  }
}
