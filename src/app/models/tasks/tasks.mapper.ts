import { TaskData, TasksData } from './tasks.interface';
import { Task } from './tasks.model';

export class TasksMapper {
  static mapCollection(response: TasksData): Task[] {
    return response.data;
  }

  static fromTaskData(taskData: TaskData): Task {
    return taskData.data;
  }

  static toTask(task: Task): TaskData {
    return {
      data: task,
    };
  }
}
