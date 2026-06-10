import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { WebsocketService } from './services/websocket.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly ws = inject(WebsocketService);
  protected readonly wsInput = signal('');

  ngOnInit(): void {
    this.ws.connect();
  }

  enviarWs(): void {
    this.ws.send(this.wsInput());
    this.wsInput.set('');
  }
}
