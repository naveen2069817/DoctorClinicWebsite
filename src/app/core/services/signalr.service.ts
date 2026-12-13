import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../authentication/auth.service';
import { TenantService } from '../tenant/tenant.service';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hub?: signalR.HubConnection;
  private connectedSubject = new BehaviorSubject<boolean>(false);
  connected$ = this.connectedSubject.asObservable();

  private messageSubject = new Subject<any>();
  message$ = this.messageSubject.asObservable();

  private notificationSubject = new Subject<any>();
  notification$ = this.notificationSubject.asObservable();

  private typingSubject = new Subject<any>();
  typing$ = this.typingSubject.asObservable();

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private tenant: TenantService
  ) {}

  async connect(): Promise<void> {
    if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) return;
    if (!this.auth.isAuthenticated()) return;

    const query = `?tenant=${encodeURIComponent(this.tenant.getCurrentHost())}`;
    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.hubUrl}${query}`, {
        accessTokenFactory: () => this.auth.getToken() || ''
      })
      .withAutomaticReconnect()
      .build();

    this.hub.on('receiveMessage', (m) => this.messageSubject.next(m));
    this.hub.on('notification', (n) => this.notificationSubject.next(n));
    this.hub.on('userTyping', (t) => this.typingSubject.next(t));
    this.hub.onreconnected(() => this.connectedSubject.next(true));
    this.hub.onclose(() => this.connectedSubject.next(false));

    try {
      await this.hub.start();
      this.connectedSubject.next(true);
    } catch {
      this.connectedSubject.next(false);
    }
  }

  async disconnect(): Promise<void> {
    if (this.hub) {
      await this.hub.stop();
      this.hub = undefined;
      this.connectedSubject.next(false);
    }
  }

  async joinConversation(id: number): Promise<void> {
    await this.connect();
    await this.hub?.invoke('JoinConversation', id);
  }

  async leaveConversation(id: number): Promise<void> {
    if (this.hub?.state === signalR.HubConnectionState.Connected) {
      await this.hub.invoke('LeaveConversation', id);
    }
  }

  async sendMessage(conversationId: number, text: string): Promise<void> {
    await this.connect();
    await this.hub?.invoke('SendMessage', conversationId, text);
  }

  async markRead(conversationId: number): Promise<void> {
    if (this.hub?.state === signalR.HubConnectionState.Connected) {
      await this.hub.invoke('MarkConversationRead', conversationId);
    }
  }

  getConversations(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/chat/conversations`);
  }

  startConversation(doctorId: number, patientId: number): Observable<any> {
    return this.http.post(`${environment.apiUrl}/chat/conversations`, { doctorId, patientId });
  }

  getMessages(conversationId: number, page = 1): Observable<any> {
    return this.http.get(`${environment.apiUrl}/chat/conversations/${conversationId}/messages`, { params: { page, pageSize: 40 } });
  }
}
