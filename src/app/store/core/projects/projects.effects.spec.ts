import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, toArray } from 'rxjs';
import { ProjectsService } from '../../../services/projects/projects.service';
import { TasksService } from '../../../services/tasks/tasks.service';
import { successMessage } from '../messages';
import { deleteAllProjectTaskSuccessful } from '../tasks';
import { deleteProjectSuccessful } from './projects.actions';
import { ProjectsEffects } from './projects.effects';

describe('ProjectsEffects', () => {
  it('should delete the project after its tasks have been deleted', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<ProjectsService>('ProjectsService', ['deleteProject']);
    service.deleteProject.and.returnValue(of('p1'));
    TestBed.configureTestingModule({
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: service },
        { provide: TasksService, useValue: {} },
      ],
    });
    TestBed.inject(ProjectsEffects)
      .deleteProject$.pipe(take(2), toArray())
      .subscribe(actions => {
        expect(service.deleteProject).toHaveBeenCalledOnceWith('p1');
        expect(actions).toEqual([
          deleteProjectSuccessful({ id: 'p1' }),
          successMessage({ message: 'projects.delete.success' }),
        ]);
        done();
      });
    actions$.next(deleteAllProjectTaskSuccessful({ projectId: 'p1' }));
  });
});
