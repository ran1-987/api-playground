import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CommandPaletteComponent } from './shared/ui/command-palette/command-palette.component';
import { ToastHostComponent } from './shared/ui/toast-host/toast-host.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPaletteComponent, ToastHostComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
