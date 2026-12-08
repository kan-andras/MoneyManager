import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../app/services/auth.service';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { User } from '../../app/interfaces/user';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterModule],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit {

  constructor(
    private auth: AuthService
  ) {}

  loggedUser: string = '';
  isLoggedIn: boolean = false;
  username: string = '';
  isDarkMode = false;

  private readonly themeStorageKey = 'money-manager-theme';

  ngOnInit() {
    this.isDarkMode = localStorage.getItem(this.themeStorageKey) === 'dark';
    this.applyTheme();

    this.auth.isloggedIn$.subscribe((res) => {
      this.isLoggedIn = res;
      if (res) {
        this.loggedUser = this.auth.loggedUser().name;
        this.username = this.auth.loggedUser().name;
      } else {
        this.loggedUser = '';
        this.username = '';
      }
    });
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    localStorage.setItem(this.themeStorageKey, this.isDarkMode ? 'dark' : 'light');
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-bs-theme', this.isDarkMode ? 'dark' : 'light');
  }
}
