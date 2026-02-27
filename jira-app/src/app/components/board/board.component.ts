import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Issue, IssueStatus } from '../../models/issue.model';
import { JiraService } from '../../services/jira.service';
import { IssueCardComponent } from '../issue-card/issue-card.component';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, IssueCardComponent],
  template: `
    <div class="board-container">
      <div class="board-header">
        <h2>Issue Board</h2>
        <div class="board-stats">
          <span class="stat-item">
            <strong>{{ issueStats().total }}</strong> Total Issues
          </span>
          <span class="stat-item">
            <strong>{{ issueStats().storyPoints }}</strong> Story Points
          </span>
        </div>
      </div>

      <div class="board-columns">
        <div class="column" *ngFor="let column of columns">
          <div class="column-header">
            <h3>{{ column.title }}</h3>
            <span class="issue-count">{{ getIssuesForColumn(column.status).length }}</span>
          </div>
          
          <div class="column-content" 
               [class.empty]="getIssuesForColumn(column.status).length === 0">
            <app-issue-card
              *ngFor="let issue of getIssuesForColumn(column.status)"
              [issue]="issue"
              (issueUpdated)="onIssueUpdated($event)">
            </app-issue-card>
            
            <div class="empty-state" *ngIf="getIssuesForColumn(column.status).length === 0">
              <p>No issues in {{ column.title.toLowerCase() }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .board-container {
      padding: 1.5rem;
      background: #f4f5f7;
      min-height: 100vh;
    }

    .board-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e1e4e8;
    }

    .board-header h2 {
      margin: 0;
      color: #172b4d;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .board-stats {
      display: flex;
      gap: 1rem;
    }

    .stat-item {
      font-size: 0.875rem;
      color: #5e6c84;
    }

    .stat-item strong {
      color: #172b4d;
    }

    .board-columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
      height: calc(100vh - 120px);
    }

    .column {
      background: #ffffff;
      border-radius: 8px;
      border: 1px solid #e1e4e8;
      display: flex;
      flex-direction: column;
      min-height: 200px;
    }

    .column-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #e1e4e8;
      background: #fafbfc;
      border-radius: 8px 8px 0 0;
    }

    .column-header h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #172b4d;
    }

    .issue-count {
      background: #e1e4e8;
      color: #5e6c84;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .column-content {
      flex: 1;
      padding: 0.75rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .column-content.empty {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-state {
      text-align: center;
      color: #5e6c84;
      font-size: 0.875rem;
      padding: 2rem;
    }

    .empty-state p {
      margin: 0;
    }

    @media (max-width: 768px) {
      .board-columns {
        grid-template-columns: 1fr;
        gap: 0.75rem;
      }
      
      .board-container {
        padding: 1rem;
      }
    }
  `]
})
export class BoardComponent {
  private jiraService = inject(JiraService);
  
  filteredIssues = this.jiraService.filteredIssues;
  issueStats = this.jiraService.issueStats;

  columns = [
    { status: IssueStatus.TODO, title: 'To Do' },
    { status: IssueStatus.IN_PROGRESS, title: 'In Progress' },
    { status: IssueStatus.IN_REVIEW, title: 'In Review' },
    { status: IssueStatus.DONE, title: 'Done' }
  ];

  getIssuesForColumn(status: IssueStatus): Issue[] {
    return this.filteredIssues().filter(issue => issue.status === status);
  }

  onIssueUpdated(issue: Issue) {
    this.jiraService.updateIssue(issue.id, { status: issue.status });
  }
}