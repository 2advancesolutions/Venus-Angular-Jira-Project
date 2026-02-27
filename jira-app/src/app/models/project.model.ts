export interface Project {
  id: string;
  key: string;
  name: string;
  description: string;
  lead: User;
  members: User[];
  sprints: Sprint[];
  issues: Issue[];
  createdAt: Date;
  updatedAt: Date;
  avatarUrl?: string;
  isPrivate: boolean;
}

import { User } from './user.model';
import { Sprint } from './sprint.model';
import { Issue } from './issue.model';