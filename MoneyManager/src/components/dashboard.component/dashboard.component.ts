import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../app/services/api.service';
import { AuthService } from '../../app/services/auth.service';
import { MessageService } from '../../app/services/message';
import { User } from '../../app/interfaces/user';


@Component({
  imports: [],
  selector: 'app-dashboard.component',
  styleUrl: './dashboard.component.scss',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  user : User | null = null;
  constructor(
      private authService: AuthService,
      private apiService: ApiService,
      private messageService: MessageService
    ) {
      this.user = this.authService.loggedUser();
    }

    
}
