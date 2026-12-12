import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../app/services/auth.service';

@Component({
  imports: [RouterLink],
  selector: 'app-notfound.component',
  styleUrl: './notfound.component.scss',
  templateUrl: './notfound.component.html',
})
export class NotfoundComponent {}
