import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { BoardComponent } from './components/board/board.component';
import { IssueModalComponent } from './components/issue-modal/issue-modal.component';
import { JiraService } from './services/jira.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HeaderComponent, BoardComponent, IssueModalComponent],
  template: `
    <div class="app-container">
      <app-header></app-header>
      <main class="main-content">
        <app-board></app-board>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: #f4f5f7;
    }

    .main-content {
      padding: 0;
    }
  `]
})
export class AppComponent {
  private jiraService = inject(JiraService);

  constructor() {
    // Initialize with sample data
    this.jiraService.loadSampleData();
  }
}