import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Issue, IssueType, IssuePriority, IssueStatus, User } from '../../models/issue.model';
import { JiraService } from '../../services/jira.service';

@Component({
  selector: 'app-issue-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="modal-overlay" (click)="onClose()">
      <div class="modal-container" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ isEditMode() ? 'Edit Issue' : 'Create New Issue' }}</h3>
          <button class="close-btn" (click)="onClose()">×</button>
        </div>

        <form [formGroup]="issueForm" (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label for="title">Title *</label>
            <input 
              type="text" 
              id="title" 
              formControlName="title"
              class="form-input"
              placeholder="Enter issue title"
              [class.error]="issueForm.get('title')?.invalid && issueForm.get('title')?.touched">
            <div class="error-message" *ngIf="issueForm.get('title')?.invalid && issueForm.get('title')?.touched">
              Title is required
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              formControlName="description"
              class="form-textarea"
              rows="4"
              placeholder="Enter issue description">
            </textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="type">Type *</label>
              <select 
                id="type" 
                formControlName="type"
                class="form-select"
                [class.error]="issueForm.get('type')?.invalid && issueForm.get('type')?.touched">
                <option value="">Select type</option>
                <option *ngFor="let type of issueTypes" [value]="type.value">
                  {{ type.label }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="priority">Priority *</label>
              <select 
                id="priority" 
                formControlName="priority"
                class="form-select"
                [class.error]="issueForm.get('priority')?.invalid && issueForm.get('priority')?.touched">
                <option value="">Select priority</option>
                <option *ngFor="let priority of issuePriorities" [value]="priority.value">
                  {{ priority.label }}
                </option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="status">Status *</label>
              <select 
                id="status" 
                formControlName="status"
                class="form-select"
                [class.error]="issueForm.get('status')?.invalid && issueForm.get('status')?.touched">
                <option value="">Select status</option>
                <option *ngFor="let status of issueStatuses" [value]="status.value">
                  {{ status.label }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="storyPoints">Story Points</label>
              <input 
                type="number" 
                id="storyPoints" 
                formControlName="storyPoints"
                class="form-input"
                min="0"
                max="100"
                placeholder="0">
            </div>
          </div>

          <div class="form-group">
            <label for="assignee">Assignee</label>
            <select 
              id="assignee" 
              formControlName="assignee"
              class="form-select">
              <option value="">Unassigned</option>
              <option *ngFor="let user of users()" [value]="user.id">
                {{ user.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="labels">Labels</label>
            <input 
              type="text" 
              id="labels" 
              formControlName="labels"
              class="form-input"
              placeholder="Enter labels separated by commas">
            <small class="form-help">Separate labels with commas</small>
          </div>

          <div class="form-actions">
            <button 
              type="button" 
              class="btn btn-secondary" 
              (click)="onClose()">
              Cancel
            </button>
            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="issueForm.invalid || isSubmitting()">
              {{ isSubmitting() ? 'Saving...' : (isEditMode() ? 'Update Issue' : 'Create Issue') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
      animation: slideUp 0.2s ease;
    }

    @keyframes slideUp {
      from { 
        opacity: 0;
        transform: translateY(20px);
      }
      to { 
        opacity: 1;
        transform: translateY(0);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e1e4e8;
    }

    .modal-header h3 {
      margin: 0;
      color: #172b4d;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #5e6c84;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background-color 0.2s ease;
    }

    .close-btn:hover {
      background: #f4f5f7;
    }

    .modal-form {
      padding: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #172b4d;
      font-size: 0.875rem;
    }

    .form-input, .form-select, .form-textarea {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #e1e4e8;
      border-radius: 4px;
      font-size: 0.875rem;
      transition: border-color 0.2s ease;
    }

    .form-input:focus, .form-select:focus, .form-textarea:focus {
      outline: none;
      border-color: #0052cc;
      box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.2);
    }

    .form-input.error, .form-select.error {
      border-color: #de350b;
    }

    .form-textarea {
      resize: vertical;
      min-height: 100px;
    }

    .error-message {
      color: #de350b;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }

    .form-help {
      color: #5e6c84;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #e1e4e8;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: 1px solid transparent;
      border-radius: 4px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background: #0052cc;
      color: white;
      border-color: #0052cc;
    }

    .btn-primary:hover:not(:disabled) {
      background: #0065ff;
      border-color: #0065ff;
    }

    .btn-primary:disabled {
      background: #97a0af;
      border-color: #97a0af;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: white;
      color: #172b4d;
      border-color: #e1e4e8;
    }

    .btn-secondary:hover {
      background: #f4f5f7;
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class IssueModalComponent {
  private jiraService = inject(JiraService);
  private fb = inject(FormBuilder);

  // Signals
  isOpen = signal(false);
  editingIssue = signal<Issue | null>(null);
  isSubmitting = signal(false);
  
  // Computed
  isEditMode = computed(() => !!this.editingIssue());
  
  // Form
  issueForm: FormGroup;

  // Static data
  issueTypes = [
    { value: IssueType.EPIC, label: 'Epic' },
    { value: IssueType.STORY, label: 'Story' },
    { value: IssueType.TASK, label: 'Task' },
    { value: IssueType.BUG, label: 'Bug' },
    { value: IssueType.SUBTASK, label: 'Subtask' }
  ];

  issuePriorities = [
    { value: IssuePriority.HIGHEST, label: 'Highest' },
    { value: IssuePriority.HIGH, label: 'High' },
    { value: IssuePriority.MEDIUM, label: 'Medium' },
    { value: IssuePriority.LOW, label: 'Low' },
    { value: IssuePriority.LOWEST, label: 'Lowest' }
  ];

  issueStatuses = [
    { value: IssueStatus.TODO, label: 'To Do' },
    { value: IssueStatus.IN_PROGRESS, label: 'In Progress' },
    { value: IssueStatus.IN_REVIEW, label: 'In Review' },
    { value: IssueStatus.DONE, label: 'Done' }
  ];

  users = this.jiraService.users;

  constructor() {
    this.issueForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      type: [IssueType.TASK, Validators.required],
      priority: [IssuePriority.MEDIUM, Validators.required],
      status: [IssueStatus.TODO, Validators.required],
      storyPoints: [0, [Validators.min(0), Validators.max(100)]],
      assignee: [''],
      labels: ['']
    });

    // Effect to populate form when editing
    effect(() => {
      const issue = this.editingIssue();
      if (issue) {
        this.issueForm.patchValue({
          title: issue.title,
          description: issue.description || '',
          type: issue.type,
          priority: issue.priority,
          status: issue.status,
          storyPoints: issue.storyPoints || 0,
          assignee: issue.assignee?.id || '',
          labels: issue.labels.join(', ')
        });
      } else {
        this.issueForm.reset({
          type: IssueType.TASK,
          priority: IssuePriority.MEDIUM,
          status: IssueStatus.TODO,
          storyPoints: 0
        });
      }
    });
  }

  open(issue?: Issue) {
    this.editingIssue.set(issue || null);
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
    this.editingIssue.set(null);
    this.issueForm.reset({
      type: IssueType.TASK,
      priority: IssuePriority.MEDIUM,
      status: IssueStatus.TODO,
      storyPoints: 0
    });
  }

  onClose() {
    this.close();
  }

  async onSubmit() {
    if (this.issueForm.invalid) {
      this.issueForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    try {
      const formValue = this.issueForm.value;
      const labels = formValue.labels 
        ? formValue.labels.split(',').map((l: string) => l.trim()).filter((l: string) => l)
        : [];

      const assignee = formValue.assignee 
        ? this.users().find(u => u.id === formValue.assignee)
        : null;

      const issueData = {
        title: formValue.title,
        description: formValue.description,
        type: formValue.type,
        priority: formValue.priority,
        status: formValue.status,
        storyPoints: formValue.storyPoints || 0,
        assignee,
        labels
      };

      if (this.isEditMode()) {
        const issue = this.editingIssue()!;
        await this.jiraService.updateIssue(issue.id, issueData);
      } else {
        await this.jiraService.createIssue(issueData);
      }

      this.close();
    } catch (error) {
      console.error('Error saving issue:', error);
    } finally {
      this.isSubmitting.set(false);
    }
  }
}