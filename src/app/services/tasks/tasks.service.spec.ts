import { HttpErrorResponse, HttpParams } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { Task } from '../../models/tasks/tasks.model';
import { ApiService } from '../api.service';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  const task: Task = {
    id: 'task-1',
    title: 'Boote buchen',
    content: 'Bis Ende Mai',
    status: 'New',
    projectId: 'project-1',
  };

  let service: TasksService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'patch', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(TasksService);
  });

  it('should load the tasks of the given project', async () => {
    apiService.get.and.returnValue(of({ data: [task] }));

    expect(await firstValueFrom(service.getTaskList('project-1'))).toEqual([task]);

    const [path, options] = apiService.get.calls.mostRecent().args;
    expect(path).toBe('/tasks');
    expect(options?.params).toEqual(jasmine.any(HttpParams));
    expect(options?.params?.get('projectId')).toBe('project-1');
  });

  it('should create a task and return the created task', async () => {
    apiService.post.and.returnValue(of({ data: task }));

    expect(await firstValueFrom(service.createTask(task))).toEqual(task);
    expect(apiService.post).toHaveBeenCalledOnceWith('/tasks', task);
  });

  it('should update a task via its id and return the updated task', async () => {
    const updated: Task = { ...task, status: 'InProgress' };
    apiService.patch.and.returnValue(of({ data: updated }));

    expect(await firstValueFrom(service.updateTask(updated))).toEqual(updated);
    expect(apiService.patch).toHaveBeenCalledOnceWith('/tasks/task-1', updated);
  });

  it('should delete a task by id', async () => {
    apiService.delete.and.returnValue(of('task-1'));

    expect(await firstValueFrom(service.deleteTask('task-1'))).toBe('task-1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/tasks/task-1');
  });

  describe('deleteAllTasks', () => {
    it('should delete every task and emit all deleted ids once', async () => {
      apiService.delete.and.callFake(<T>(path: string) => of(path.replace('/tasks/', '') as T));

      expect(await firstValueFrom(service.deleteAllTasks(['task-1', 'task-2']))).toEqual(['task-1', 'task-2']);
      expect(apiService.delete.calls.allArgs()).toEqual([['/tasks/task-1'], ['/tasks/task-2']]);
    });

    it('should emit an empty list without sending requests when no ids are given', async () => {
      expect(await firstValueFrom(service.deleteAllTasks([]))).toEqual([]);
      expect(apiService.delete).not.toHaveBeenCalled();
    });

    it('should propagate the error when one deletion fails', async () => {
      const error = new HttpErrorResponse({ status: 500 });
      apiService.delete.and.returnValues(
        of('task-1'),
        throwError(() => error)
      );

      await expectAsync(firstValueFrom(service.deleteAllTasks(['task-1', 'task-2']))).toBeRejectedWith(error);
    });
  });
});
