import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { take } from 'rxjs';

/**
 * Component for handling file uploads in the management section.
 * Provides functionality to select, upload, and manage files.
 */
@Component({
  selector: 'app-articles-file-upload',
  standalone: true,
  templateUrl: './articles-file-upload.component.html',
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatStepperModule,
  ],
})
export class ArticlesFileUploadComponent {
  /** The name of the selected file */
  fileName: string = '';
  /** Current status of the upload process, displayed to the user */
  uploadStatus!: string;
  /** The file that has been selected for upload */
  private selectedFile: File | null = null;
  /** Flag indicating whether a file has been selected */
  fileUploaded: boolean = false;
  /** Flag indicating whether a file has been successfully transmitted to the server */
  fileTransmitted: boolean = false;

  constructor(
    private accountFacade: AccountFacade,
    private translateService: TranslateService
  ) {
    this.uploadStatus = this.translateService.instant('articles.management.file-upload.status.initial');
  }

  /**
   * Handles the file selection event from the input element.
   * @param event - The file input change event
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.handleFile(input.files[0]);
      this.fileUploaded = true;
    }
  }

  /**
   * Processes the selected file and updates component state.
   * @param file - The file selected by the user
   */
  handleFile(file: File): void {
    this.selectedFile = file;
    this.fileName = file.name;
  }

  /**
   * Uploads the selected file to the server.
   * Updates status and notifies the user upon successful upload.
   */
  uploadFile(): void {
    this.accountFacade
      .uploadFile(this.selectedFile as File)
      .pipe(take(1))
      .subscribe(() => {
        this.fileTransmitted = true;
        this.accountFacade.successfulFileUpload(
          this.translateService.instant('articles.management.file-upload.status.successful')
        );
      });
    this.uploadStatus = this.translateService.instant('articles.management.file-upload.status.successful');
  }

  /**
   * Resets the form to its initial state.
   * Clears file selection and resets status flags.
   */
  resetForm(): void {
    this.fileTransmitted = false;
    this.fileUploaded = false;
    this.fileName = '';
  }
}
