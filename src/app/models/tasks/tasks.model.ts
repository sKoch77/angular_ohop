export interface Task {
  // task title
  title: string;
  // task content
  content: string;
  // task status
  status: 'New' | 'InProgress' | 'Resolved';
  // id of the task
  id: string;
  // members of the task
  members?: string[];
  // date of creation
  creationDate?: Date;
  // project id
  projectId: string;
}
