import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IssueModalComponent } from '../issue-modal/issue-modal.component';
import { JiraService } from '../../services/jira.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, IssueModalComponent],
  template: `
    <header class="app-header">
      <div class="header-content">
        <div class="header-left">
          <h1>Jira Board</h1>
        </div>

        <div class="header-center">
          <div class="search-container">
            <input 
              type="text" 
              placeholder="Search issues..."
              class="search-input"
              [ngModel]="searchQuery()"
              (ngModelChange)="onSearchChange($event)">
          </div>
        </div>

        <div class="header-right">
          <div class="filter-container">
            <select 
              class="filter-select"
              [ngModel]="selectedAssignee()"
              (ngModelChange)="onAssigneeFilterChange($event)">
              <option value="">All Assignees</option>
              <option *ngFor="let user of users()" [value]="user.id">
                {{ user.name }}
              </option>
            </select>

            <select 
              class="filter-select"
              [ngModel]="selectedPriority()"
              (ngModelChange)="onPriorityFilterChange($event)">
              <option value="">All Priorities</option>
              <option *ngFor="let priority of priorities" [value]="priority.value">
                {{ priority.label }}
              </option>
            </select>

            <select 
              class="filter-select"
              [ngModel]="selectedType()"
              (ngModelChange)="onTypeFilterChange($event)">
              <option value="">All Types</option>
              <option *ngFor="let type of types" [value]="type.value">
                {{ type.label }}
              </option>
            </select>
          </div>

          <button class="create-btn" (click)="openCreateModal()">
            Create Issue
          </button>
        </div>
      </div>
    </header>

    <app-issue-modal></app-issue-modal>
  `,
  styles: [`
    .app-header {
      background: #ffffff;
      border-bottom: 1px solid #e1e4e8;
      padding: 1rem 1.5rem;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header-left h1 {
      margin: 0;
      color: #172b4d;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .header-center {
      flex: 1;
      max-width: 400px;
    }

    .search-container {
      position: relative;
    }

    .search-input {
      width: 100%;
      padding: 0.5rem 1rem;
      border: 1px solid #e1e4e8;
      border-radius: 6px;
      font-size: 0.875rem;
      transition: all 0.2s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: #0052cc;
      box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.2);
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .filter-container {
      display: flex;
      gap: 0.5rem;
    }

    .filter-select {
      padding: 0.5rem;
      border: 1px solid #e1e4e8;
      border-radius: 4px;
      font-size: 0.875rem;
      background: white;
      cursor: pointer;
    }

    .filter-select:focus {
      outline: none;
      border-color: #0052cc;
    }

    .create-btn {
      background: #0052cc;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .create-btn:hover {
      background: #0065ff;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .header-center {
        max-width: none;
      }

      .filter-container {
        flex-wrap: wrap;
      }

      .create-btn {
        width: 100%;
      }
    }
  `]
})
export class HeaderComponent {
  private jiraService = inject(JiraService);
  private modalComponent = inject(IssueModalComponent);

  // Signals
  searchQuery = this.jiraService.searchQuery;
  selectedAssignee = this.jiraService.selectedAssignee;
  selectedPriority = this.jiraService.selectedPriority;
  selectedType = this.jiraService.selectedType;
  users = this.jiraService.users;

  // Static data
  priorities = [
    { value: 'highest', label: 'Highest' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
    { value: 'lowest', label: 'Lowest' }
  ];

  types = [
    { value: 'epic', label: 'Epic' },
    { value: 'story', label: 'Story' },
    { value: 'task', label: 'Task' },
    { value: 'bug', label: 'Bug' },
    { value: 'subtask', label: 'Subtask' }
  ];

  onSearchChange(query: string) {
    this.jiraService.setSearchQuery(query);
  }

  onAssigneeFilterChange(assigneeId: string) {
    this.jiraService.setSelectedAssignee(assigneeId);
  }

  onPriorityFilterChange(priority: string) {
    this.jiraService.setSelectedPriority(priority);
  }

  onTypeFilterChange(type: string) {
    this.jiraService.setSelectedType(type);
  }

  openCreateModal() {
    this.modalComponent.open();
  }
}