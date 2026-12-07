import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MessageComponent } from '../components/message/message';
import { Navbar } from '../components/navbar/navbar';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';

@Component({
  imports: [RouterOutlet, Navbar, Footer, Header, MessageComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Money Manager');
  cmpny: string = 'Bajai SZC Türr István Technikum';
  athr: string = '13.A szoftverfejlesztő';
}
