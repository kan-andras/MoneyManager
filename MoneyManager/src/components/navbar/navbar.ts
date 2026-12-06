import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../app/services/auth.service';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';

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

  ngOnInit() {
    this.auth.isloggedIn$.subscribe((res) => {
      this.isLoggedIn = res;
      if (res) {
        this.loggedUser = this.auth.loggedUser().name;
      } else {
        this.loggedUser = '';
      }
    });
  }
}
