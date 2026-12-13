import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { SignalRService } from '../../core/services/signalr.service';
import { AuthService } from '../../core/authentication/auth.service';
import { TenantService } from '../../core/tenant/tenant.service';

@Component({
  selector: 'app-portal-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h5 class="fw-bold mb-0">Real-Time Doctor–Patient Chat</h5>
        <small class="text-muted">SignalR Status: <span [class.text-success]="connected" [class.text-danger]="!connected">{{ connected ? 'Connected' : 'Connecting...' }}</span></small>
      </div>
      <div *ngIf="auth.isPatient() && doctors.length" class="d-flex gap-2">
        <select class="form-select form-select-sm" [(ngModel)]="pickDoctorId">
          <option [ngValue]="null">Start chat with Doctor...</option>
          <option *ngFor="let d of doctors" [ngValue]="d.id">{{ d.fullName }}</option>
        </select>
        <button class="btn btn-brand btn-sm" (click)="startWithDoctor()" [disabled]="!pickDoctorId">Start</button>
      </div>
    </div>

    <div class="card border-0 shadow-sm overflow-hidden" style="height: 520px;">
      <div class="row g-0 h-100">
        <div class="col-md-4 border-end h-100 d-flex flex-column">
          <div class="p-3 bg-light border-bottom fw-semibold small">Conversations ({{ conversations.length }})</div>
          <div class="overflow-auto flex-grow-1">
            <div *ngFor="let c of conversations" class="p-3 border-bottom small" style="cursor:pointer;"
                 [class.bg-primary]="selected?.id === c.id" [class.bg-opacity-10]="selected?.id === c.id"
                 (click)="selectConv(c)">
              <div class="d-flex justify-content-between">
                <strong>{{ c.doctorName }} &harr; {{ c.patientName }}</strong>
                <span *ngIf="c.unreadCount > 0" class="badge bg-danger rounded-pill">{{ c.unreadCount }}</span>
              </div>
              <div class="text-muted text-truncate mt-1">{{ c.lastMessagePreview || 'No messages yet' }}</div>
            </div>
            <div *ngIf="!conversations.length" class="p-4 text-center text-muted small">No active conversations yet.</div>
          </div>
        </div>

        <div class="col-md-8 h-100 d-flex flex-column">
          <ng-container *ngIf="selected; else pickOne">
            <div class="p-3 border-bottom fw-bold small bg-white">{{ selected.doctorName }} &amp; {{ selected.patientName }}</div>
            <div class="flex-grow-1 overflow-auto p-3 bg-light">
              <div *ngFor="let m of messages" class="d-flex mb-2"
                   [class.justify-content-end]="m.senderUserId === currentUserId"
                   [class.justify-content-start]="m.senderUserId !== currentUserId">
                <div class="p-2 px-3 rounded-3 small shadow-sm" style="max-width:75%;"
                     [ngClass]="m.senderUserId === currentUserId ? 'bg-brand text-white' : 'bg-white text-dark'">
                  <div style="font-size:11px;opacity:.8;">{{ m.senderName }}</div>
                  <div class="mt-1">{{ m.messageText }}</div>
                  <div class="text-end" style="font-size:10px;opacity:.7;">{{ m.sentAt | date:'shortTime' }}</div>
                </div>
              </div>
            </div>
            <form class="p-3 border-top bg-white input-group" (ngSubmit)="send()">
              <input class="form-control form-control-sm" [(ngModel)]="text" name="text" placeholder="Type your message...">
              <button class="btn btn-brand btn-sm px-3" type="submit" [disabled]="!text.trim()">Send</button>
            </form>
          </ng-container>
          <ng-template #pickOne>
            <div class="h-100 d-flex align-items-center justify-content-center text-muted small">Select a conversation to view messages.</div>
          </ng-template>
        </div>
      </div>
    </div>
  `
})
export class PortalChatComponent implements OnInit, OnDestroy {
  conversations: any[] = [];
  selected: any = null;
  messages: any[] = [];
  text = '';
  connected = false;
  currentUserId = 0;
  doctors: any[] = [];
  pickDoctorId: number | null = null;
  private subs: Subscription[] = [];

  constructor(
    private signalR: SignalRService,
    public auth: AuthService,
    private tenant: TenantService
  ) {}

  async ngOnInit(): Promise<void> {
    this.currentUserId = this.auth.getSession()?.userId || 0;
    this.doctors = this.tenant.getWebsiteSnapshot()?.doctors || [];
    await this.signalR.connect();
    this.loadConversations();
    this.subs.push(
      this.signalR.connected$.subscribe((c) => (this.connected = c)),
      this.signalR.message$.subscribe((m) => {
        if (this.selected && m.conversationId === this.selected.id) {
          this.messages.push(m);
          if (m.senderUserId !== this.currentUserId) this.signalR.markRead(this.selected.id);
        }
        this.loadConversations();
      })
    );
  }

  ngOnDestroy(): void {
    if (this.selected) this.signalR.leaveConversation(this.selected.id);
    this.subs.forEach((s) => s.unsubscribe());
  }

  loadConversations(): void {
    this.signalR.getConversations().subscribe({ next: (c) => (this.conversations = c || []), error: () => {} });
  }

  async selectConv(c: any): Promise<void> {
    if (this.selected) await this.signalR.leaveConversation(this.selected.id);
    this.selected = c;
    await this.signalR.joinConversation(c.id);
    this.signalR.getMessages(c.id).subscribe({ next: (res) => (this.messages = res.messages || []) });
    await this.signalR.markRead(c.id);
    c.unreadCount = 0;
  }

  async send(): Promise<void> {
    if (!this.text.trim() || !this.selected) return;
    const msg = this.text.trim();
    this.text = '';
    await this.signalR.sendMessage(this.selected.id, msg);
  }

  startWithDoctor(): void {
    const patientId = this.auth.getSession()?.patientId;
    if (!this.pickDoctorId || !patientId) return;
    this.signalR.startConversation(this.pickDoctorId, patientId).subscribe({
      next: () => this.loadConversations()
    });
  }
}
