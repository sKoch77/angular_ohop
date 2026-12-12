import { Task } from '../../../models/tasks/tasks.model';
import { createTaskSuccessful, deleteTaskSuccessful, loadTasksSuccessful, updateTaskSuccessful } from './tasks.actions';
import { initialState, taskReducer } from './tasks.reducer';
import { getTaskById, getTasksByProjectId } from './tasks.selectors';

describe('taskReducer and selectors', () => {
  it('should update tasks and select only the requested project', () => {
    const first: Task = { id: '1', title: 'First', content: '', status: 'New', projectId: 'p1' };
    const second: Task = { ...first, id: '2', projectId: 'p2' };
    let state = taskReducer(initialState, loadTasksSuccessful({ tasks: [first] }));
    state = taskReducer(state, createTaskSuccessful({ task: second }));
    state = taskReducer(state, updateTaskSuccessful({ task: { ...first, status: 'Resolved' } }));
    expect(getTaskById('1')({ tasks: state })?.status).toBe('Resolved');
    expect(getTasksByProjectId('p2')({ tasks: state })).toEqual([second]);
    state = taskReducer(state, deleteTaskSuccessful({ id: '2' }));
    expect(getTasksByProjectId('p2')({ tasks: state })).toEqual([]);
  });
});
