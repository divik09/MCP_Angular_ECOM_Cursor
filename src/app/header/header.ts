
import { Component, input, output, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Header {
  // Inputs
  title = input<string>('My Angular App');
  showNavigation = input<boolean>(true);
  isLoggedIn = input<boolean>(false);
  
  // Outputs
  menuToggle = output<void>();
  logout = output<void>();
  
  // Signals for local state
  isMenuOpen = signal<boolean>(false);
  
  // Computed properties
  menuIcon = computed(() => 
    this.isMenuOpen() ? '✕' : '☰'
  );
  
  // Methods
  toggleMenu(): void {
    this.isMenuOpen.update(open => !open);
    this.menuToggle.emit();
  }
  
  onLogout(): void {
    this.logout.emit();
  }
}
