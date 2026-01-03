import { Injectable } from '@angular/core';
import { map, Observable, of, take } from 'rxjs';
import { ImageNameListData } from '../../models/configurations/configurations.interface';
import { Email } from '../../models/emails/emails.model';
import { ApiService } from '../api.service';

/**
 * The Images Service handles the interaction with the REST API concerning image files.
 */
@Injectable({ providedIn: 'root' })
export class ImagesService {
  constructor(private apiService: ApiService) {}

  getImageNameList(): Observable<string[]> {
    return this.apiService.get<ImageNameListData>('/files').pipe(map(result => result.data));
  }

  uploadFile(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', new File([file], file.name.toLowerCase(), { type: file.type }));
    return this.apiService.post<string>('/files', formData);
  }

  deleteFile(fileName: string): Observable<string> {
    return this.apiService.delete<string>('/files/'.concat(fileName));
  }

  sendEmail(email: Email): Observable<string> {
    let returnMessage: string = 'Email could not be sent!';
    this.apiService
      .post<string>('/emails', email)
      .pipe(take(1))
      .subscribe(() => {
        returnMessage = 'Email sent successfully!';
      });
    return of(returnMessage);
  }
}
