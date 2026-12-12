import {
  createProjectSuccessful,
  deleteProjectSuccessful,
  loadProjectsSuccessful,
  updateProjectSuccessful,
} from './projects.actions';
import { initialState, projectReducer } from './projects.reducer';
import { getAllProjects, getProjectById } from './projects.selectors';

describe('projectReducer and selectors', () => {
  it('should replace, add, update and remove projects', () => {
    const first = { id: '1', title: 'First' };
    const second = { id: '2', title: 'Second' };
    let state = projectReducer(initialState, loadProjectsSuccessful({ projects: [first] }));
    state = projectReducer(state, createProjectSuccessful({ project: second }));
    state = projectReducer(state, updateProjectSuccessful({ project: { ...second, title: 'Updated' } }));
    expect(getProjectById('2')({ projects: state })?.title).toBe('Updated');
    state = projectReducer(state, deleteProjectSuccessful({ id: '1' }));
    expect(getAllProjects({ projects: state }).map(item => item.id)).toEqual(['2']);
    state = projectReducer(state, loadProjectsSuccessful({ projects: [] }));
    expect(getAllProjects({ projects: state })).toEqual([]);
  });
});
