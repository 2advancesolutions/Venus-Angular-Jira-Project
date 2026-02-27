import { Injectable, signal, computed, effect } from '@angular/core';
import { Issue, IssueStatus, IssueType, IssuePriority } from '../models/issue.model';
import { Sprint, SprintStatus } from '../models/sprint.model';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class JiraService {
  // Core state signals
  private _issues = signal<Issue[]>([]);
  private _sprints = signal<Sprint[]>([]);
  private _projects = signal<Project[]>([]);
  private _users = signal<User[]>([]);
  private _currentUser = signal<User | null>(null);
  private _selectedProject = signal<Project | null>(null);
  
  // Filter state signals
  private _statusFilter = signal<IssueStatus[]>([]);
  private _assigneeFilter = signal<string[]>([]);
  private _priorityFilter = signal<IssuePriority[]>([]);
  private _typeFilter = signal<IssueType[]>([]);
  private _searchQuery = signal<string>('');
  private _selectedSprint = signal<Sprint | null>(null);

  // Computed signals for derived state
  issues = computed(() => this._issues());
  sprints = computed(() => this._sprints());
  projects = computed(() => this._projects());
  users = computed(() => this._users());
  currentUser = computed(() => this._currentUser());
  selectedProject = computed(() => this._selectedProject());
  
  // Filtered issues based on current filters
  filteredIssues = computed(() => {
    const issues = this._issues();
    const statusFilter = this._statusFilter();
    const assigneeFilter = this._assigneeFilter();
    const priorityFilter = this._priorityFilter();
    const typeFilter = this._typeFilter();
    const searchQuery = this._searchQuery();
    const selectedSprint = this._selectedSprint();
    const selectedProject = this._selectedProject();

    return issues.filter(issue => {
      // Project filter
      if (selectedProject && issue.project.id !== selectedProject.id) {
        return false;
      }

      // Sprint filter
      if (selectedSprint && issue.sprint?.id !== selectedSprint.id) {
        return false;
      }

      // Status filter
      if (statusFilter.length > 0 && !statusFilter.includes(issue.status)) {
        return false;
      }

      // Assignee filter
      if (assigneeFilter.length > 0 && !issue.assignee?.id || !assigneeFilter.includes(issue.assignee.id)) {
        return false;
      }

      // Priority filter
      if (priorityFilter.length > 0 && !priorityFilter.includes(issue.priority)) {
        return false;
      }

      // Type filter
      if (typeFilter.length > 0 && !typeFilter.includes(issue.type)) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          issue.title.toLowerCase().includes(query) ||
          issue.description.toLowerCase().includes(query) ||
          issue.labels.some(label => label.toLowerCase().includes(query))
        );
      }

      return true;
    });
  });

  // Sprint-specific computed signals
  activeSprint = computed(() => 
    this._sprints().find(sprint => sprint.status === SprintStatus.ACTIVE) || null
  );

  futureSprints = computed(() => 
    this._sprints().filter(sprint => sprint.status === SprintStatus.FUTURE)
  );

  closedSprints = computed(() => 
    this._sprints().filter(sprint => sprint.status === SprintStatus.CLOSED)
  );

  // Issue statistics computed signals
  issueStats = computed(() => {
    const issues = this.filteredIssues();
    return {
      total: issues.length,
      todo: issues.filter(i => i.status === IssueStatus.TODO).length,
      inProgress: issues.filter(i => i.status === IssueStatus.IN_PROGRESS).length,
      inReview: issues.filter(i => i.status === IssueStatus.IN_REVIEW).length,
      done: issues.filter(i => i.status === IssueStatus.DONE).length,
      storyPoints: issues.reduce((sum, issue) => sum + (issue.storyPoints || 0), 0)
    };
  });

  constructor() {
    // Initialize with mock data
    this.initializeMockData();
    
    // Log state changes for debugging
    effect(() => {
      console.log('Current issues:', this._issues().length);
      console.log('Filtered issues:', this.filteredIssues().length);
    });
  }

  // Action methods to update state
  setIssues(issues: Issue[]) {
    this._issues.set(issues);
  }

  addIssue(issue: Issue) {
    this._issues.update(issues => [...issues, issue]);
  }

  updateIssue(id: string, updates: Partial<Issue>) {
    this._issues.update(issues => 
      issues.map(issue => 
        issue.id === id ? { ...issue, ...updates, updatedAt: new Date() } : issue
      )
    );
  }

  deleteIssue(id: string) {
    this._issues.update(issues => issues.filter(issue => issue.id !== id));
  }

  setSprints(sprints: Sprint[]) {
    this._sprints.set(sprints);
  }

  addSprint(sprint: Sprint) {
    this._sprints.update(sprints => [...sprints, sprint]);
  }

  updateSprint(id: string, updates: Partial<Sprint>) {
    this._sprints.update(sprints => 
      sprints.map(sprint => 
        sprint.id === id ? { ...sprint, ...updates, updatedAt: new Date() } : sprint
      )
    );
  }

  setProjects(projects: Project[]) {
    this._projects.set(projects);
  }

  setCurrentUser(user: User) {
    this._currentUser.set(user);
  }

  setSelectedProject(project: Project | null) {
    this._selectedProject.set(project);
  }

  // Filter methods
  setStatusFilter(statuses: IssueStatus[]) {
    this._statusFilter.set(statuses);
  }

  setAssigneeFilter(assigneeIds: string[]) {
    this._assigneeFilter.set(assigneeIds);
  }

  setPriorityFilter(priorities: IssuePriority[]) {
    this._priorityFilter.set(priorities);
  }

  setTypeFilter(types: IssueType[]) {
    this._typeFilter.set(types);
  }

  setSearchQuery(query: string) {
    this._searchQuery.set(query);
  }

  setSelectedSprint(sprint: Sprint | null) {
    this._selectedSprint.set(sprint);
  }

  clearFilters() {
    this._statusFilter.set([]);
    this._assigneeFilter.set([]);
    this._priorityFilter.set([]);
    this._typeFilter.set([]);
    this._searchQuery.set('');
  }

  // Utility methods
  getIssueById(id: string): Issue | undefined {
    return this._issues().find(issue => issue.id === id);
  }

  getSprintById(id: string): Sprint | undefined {
    return this._sprints().find(sprint => sprint.id === id);
  }

  getProjectById(id: string): Project | undefined {
    return this._projects().find(project => project.id === id);
  }

  getUserById(id: string): User | undefined {
    return this._users().find(user => user.id === id);
  }

  private initializeMockData() {
    // Mock users
    const mockUsers: User[] = [
      {
        id: 'user-1',
        name: 'Alice Johnson',
        email: 'alice@company.com',
        avatarUrl: 'https://via.placeholder.com/32x32/007bff/ffffff?text=AJ'
      },
      {
        id: 'user-2',
        name: 'Bob Smith',
        email: 'bob@company.com',
        avatarUrl: 'https://via.placeholder.com/32x32/28a745/ffffff?text=BS'
      },
      {
        id: 'user-3',
        name: 'Carol Davis',
        email: 'carol@company.com',
        avatarUrl: 'https://via.placeholder.com/32x32/dc3545/ffffff?text=CD'
      }
    ];

    // Mock project
    const mockProject: Project = {
      id: 'project-1',
      key: 'PROJ',
      name: 'Sample Project',
      description: 'A sample project for demonstration',
      lead: mockUsers[0],
      members: mockUsers,
      sprints: [],
      issues: [],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date(),
      isPrivate: false
    };

    // Mock sprint
    const mockSprint: Sprint = {
      id: 'sprint-1',
      name: 'Sprint 1',
      goal: 'Complete initial setup and core features',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-29'),
      status: SprintStatus.ACTIVE,
      project: mockProject,
      issues: [],
      createdAt: new Date('2024-01-14'),
      updatedAt: new Date()
    };

    // Mock issues
    const mockIssues: Issue[] = [
      {
        id: 'issue-1',
        title: 'Setup Angular 21 project with standalone components',
        description: 'Initialize the project with latest Angular 21 features including standalone components and signals',
        type: IssueType.TASK,
        status: IssueStatus.DONE,
        priority: IssuePriority.HIGH,
        assignee: mockUsers[0],
        reporter: mockUsers[0],
        project: mockProject,
        sprint: mockSprint,
        labels: ['setup', 'angular21'],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date(),
        storyPoints: 5,
        attachments: [],
        comments: []
      },
      {
        id: 'issue-2',
        title: 'Create Jira service with signals-based state management',
        description: 'Implement the core service using Angular signals for reactive state management',
        type: IssueType.STORY,
        status: IssueStatus.IN_PROGRESS,
        priority: IssuePriority.HIGH,
        assignee: mockUsers[1],
        reporter: mockUsers[0],
        project: mockProject,
        sprint: mockSprint,
        labels: ['backend', 'signals'],
        createdAt: new Date('2024-01-16'),
        updatedAt: new Date(),
        storyPoints: 8,
        attachments: [],
        comments: []
      },
      {
        id: 'issue-3',
        title: 'Design and implement issue board component',
        description: 'Create a kanban-style board for visualizing issues across different statuses',
        type: IssueType.STORY,
        status: IssueStatus.TODO,
        priority: IssuePriority.MEDIUM,
        assignee: mockUsers[2],
        reporter: mockUsers[1],
        project: mockProject,
        sprint: mockSprint,
        labels: ['frontend', 'board'],
        createdAt: new Date('2024-01-17'),
        updatedAt: new Date(),
        storyPoints: 13,
        attachments: [],
        comments: []
      }
    ];

    // Update references
    mockProject.sprints = [mockSprint];
    mockProject.issues = mockIssues;
    mockSprint.issues = mockIssues;

    // Set initial state
    this._users.set(mockUsers);
    this._projects.set([mockProject]);
    this._sprints.set([mockSprint]);
    this._issues.set(mockIssues);
    this._currentUser.set(mockUsers[0]);
    this._selectedProject.set(mockProject);
    this._selectedSprint.set(mockSprint);
  }
}