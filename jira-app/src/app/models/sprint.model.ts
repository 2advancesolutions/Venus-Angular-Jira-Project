export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  startDate: Date;
  endDate: Date;
  status: SprintStatus;
  project: Project;
  issues: Issue[];
  createdAt: Date;
  updatedAt: Date;
}

export enum SprintStatus {
  FUTURE = 'future',
  ACTIVE = 'active',
  CLOSED = 'closed'
}

import { Issue } from './issue.model';
import { Project } from './project.model';