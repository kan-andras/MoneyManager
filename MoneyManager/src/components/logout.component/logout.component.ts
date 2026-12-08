import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';

@Component({
  imports: [],
  selector: 'app-logout.component',
  styleUrl: './logout.component.scss',
  templateUrl: './logout.component.html',
})
export class LogoutComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private messageService: MessageService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.logout();
    this.messageService.show('success', 'Sikeres kijelentkezés', 'Kijelentkeztél.', 'bi-check-circle');
    this.router.navigate(['/registrationlogin']);
  }
}
