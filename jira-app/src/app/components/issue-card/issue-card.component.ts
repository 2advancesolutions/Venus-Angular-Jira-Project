import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Issue, IssueType, IssuePriority } from '../../models/issue.model';
import { JiraService } from '../../services/jira.service';

@Component({
  selector: 'app-issue-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="issue-card" [class.draggable]="true">
      <div class="issue-header">
        <div class="issue-type" [class]="'type-' + issue.type">
          <span class="type-icon">{{ getTypeIcon(issue.type) }}</span>
        </div>
        <span class="issue-key">{{ issue.project.key }}-{{ issue.id.split('-')[1] }}</span>
        <div class="issue-priority" [class]="'priority-' + issue.priority">
          <span class="priority-icon">{{ getPriorityIcon(issue.priority) }}</span>
        </div>
      </div>

      <div class="issue-title" [title]="issue.title">
        {{ issue.title }}
      </div>

      <div class="issue-meta">
        <div class="issue-assignee" *ngIf="issue.assignee">
          <img 
            [src]="issue.assignee.avatarUrl || 'https://via.placeholder.com/24x24'" 
            [alt]="issue.assignee.name"
            class="assignee-avatar"
            [title]="issue.assignee.name"
          />
        </div>
        
        <div class="issue-story-points" *ngIf="issue.storyPoints">
          <span class="story-points">{{ issue.storyPoints }}</span>
        </div>

        <div class="issue-labels" *ngIf="issue.labels.length > 0">
          <span 
            class="issue-label" 
            *ngFor="let label of issue.labels.slice(0, 2)">
            {{ label }}
          </span>
          <span class="label-more" *ngIf="issue.labels.length > 2">
            +{{ issue.labels.length - 2 }}
          </span>
        </div>
      </div>

      <div class="issue-description" *ngIf="issue.description" [title]="issue.description">
        {{ issue.description }}
      </div>
    </div>
  `,
  styles: [`
    .issue-card {
      background: #ffffff;
      border: 1px solid #e1e4e8;
      border-radius: 6px;
      padding: 0.75rem;
      cursor: grab;
      transition: all 0.2s ease;
      position: relative;
    }

    .issue-card:hover {
      box-shadow: 0 2px 8px rgba(9, 30, 66, 0.15);
      transform: translateY(-1px);
    }

    .issue-card:active {
      cursor: grabbing;
    }

    .issue-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .issue-key {
      font-size: 0.75rem;
      color: #5e6c84;
      font-weight: 600;
    }

    .issue-type, .issue-priority {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 2px;
    }

    .type-epic { background: #6554c0; color: white; }
    .type-story { background: #00875a; color: white; }
    .type-task { background: #0052cc; color: white; }
    .type-bug { background: #de350b; color: white; }
    .type-subtask { background: #97a0af; color: white; }

    .priority-highest, .priority-high { background: #de350b; color: white; }
    .priority-medium { background: #ff8b00; color: white; }
    .priority-low, .priority-lowest { background: #00875a; color: white; }

    .type-icon, .priority-icon {
      font-size: 0.625rem;
      font-weight: bold;
    }

    .issue-title {
      font-size: 0.875rem;
      font-weight: 500;
      color: #172b4d;
      margin-bottom: 0.5rem;
      line-height: 1.25;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .issue-description {
      font-size: 0.75rem;
      color: #5e6c84;
      margin-bottom: 0.5rem;
      line-height: 1.3;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .issue-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .assignee-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid #e1e4e8;
    }

    .issue-story-points {
      background: #e1e4e8;
      color: #172b4d;
      padding: 0.125rem 0.375rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      min-width: 20px;
      text-align: center;
    }

    .issue-labels {
      display: flex;
      gap: 0.25rem;
      flex-wrap: wrap;
    }

    .issue-label {
      background: #e1e4e8;
      color: #172b4d;
      padding: 0.125rem 0.375rem;
      border-radius: 3px;
      font-size: 0.6875rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .label-more {
      background: #f4f5f7;
      color: #5e6c84;
      padding: 0.125rem 0.375rem;
      border-radius: 3px;
      font-size: 0.6875rem;
    }

    /* Drag and Drop Preview Styles */
    :host-context(.cdk-drag-preview) {
      display: block;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
      border-radius: 6px;
    }

    :host-context(.cdk-drag-placeholder) {
      opacity: 0.5;
      background: #f4f5f7;
      border: 2px dashed #97a0af;
    }
  `]
})
export class IssueCardComponent {
  @Input() issue!: Issue;
  @Output() issueUpdated = new EventEmitter<Issue>();

  private jiraService = inject(JiraService);

  getTypeIcon(type: IssueType): string {
    const icons = {
      [IssueType.EPIC]: 'E',
      [IssueType.STORY]: 'S',
      [IssueType.TASK]: 'T',
      [IssueType.BUG]: 'B',
      [IssueType.SUBTASK]: '⦿'
    };
    return icons[type] || '?';
  }

  getPriorityIcon(priority: IssuePriority): string {
    const icons = {
      [IssuePriority.HIGHEST]: '↑',
      [IssuePriority.HIGH]: '↗',
      [IssuePriority.MEDIUM]: '→',
      [IssuePriority.LOW]: '↘',
      [IssuePriority.LOWEST]: '↓'
    };
    return icons[priority] || '?';
  }
}