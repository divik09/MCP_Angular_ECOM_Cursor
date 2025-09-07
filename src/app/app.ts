import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Shree Computers');
  
  onMenuToggle(): void {
    console.log('Menu toggled');
  }
  
  onLogout(): void {
    console.log('Logout clicked');
  }
}
