import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../app/services/auth.service';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { User } from '../../app/interfaces/user';
import { ChangeDetectorRef, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterModule],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit {

  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  loggedUser: string = '';
  isLoggedIn: boolean = false;
  username: string = '';
  isDarkMode = false;
  private currentRoute = '';

  private readonly themeStorageKey = 'money-manager-theme';

  ngOnInit() {
    //Az adott route megkeresése és a sidebar elemeinek kiemelése
    this.currentRoute = this.router.url.split(/[?#]/, 1)[0];
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((event) => {
      this.currentRoute = event.urlAfterRedirects.split(/[?#]/, 1)[0];
      this.cdr.detectChanges();
    });

    this.isDarkMode = localStorage.getItem(this.themeStorageKey) === 'dark';
    this.applyTheme();

    this.auth.isloggedIn$.subscribe((res) => {
      this.isLoggedIn = res;
      if (res) {
        this.loggedUser = this.auth.loggedUser().name;
        this.username = this.auth.loggedUser().name;
        this.cdr.detectChanges();
      } else {
        this.loggedUser = '';
        this.username = '';
      }
    });
  }

  //Aktuális oldal megjelenítése a navbarban
  isActiveRoute(route: string): boolean {
    return this.currentRoute === route || this.currentRoute.startsWith(route + '/');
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
