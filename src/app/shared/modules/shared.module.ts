import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule, NgbNavModule, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { FormlyModule } from '@ngx-formly/core';
import { FormlyMaterialModule } from '@ngx-formly/material';
import { CommonModule } from '@angular/common';
import { MaterialModule } from './material.module';

const importExportModules = [
  CommonModule,
  FontAwesomeModule,
  FormlyMaterialModule,
  FormlyModule,
  FormsModule,
  MaterialModule,
  NgbModule,
  NgbNavModule,
  NgbDropdownModule,
  ReactiveFormsModule,
];

@NgModule({
  imports: [...importExportModules],
  exports: [...importExportModules],
  declarations: [],
})
export class SharedModule {}
