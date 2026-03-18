import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppService } from './app.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  isLoggedIn = signal<boolean>(false);
  appService = inject(AppService);

  constructor() {
    if (this.appService.isAuthenticated()) {
      this.isLoggedIn.set(true);
    }
  }

  signIn() {
    this.appService.login();
  }

  signOut() {
    this.appService.logout();
  }
}
