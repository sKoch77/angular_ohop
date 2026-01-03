import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldTypeConfig, FormlyModule, FieldType } from '@ngx-formly/core';
import { EditorComponent } from '@tinymce/tinymce-angular';

@Component({
  selector: 'app-formly-field-tiny-mce',
  standalone: true,
  templateUrl: './tiny-mce-field.component.html',
  imports: [EditorComponent, FormlyModule, ReactiveFormsModule],
})
export class TinyMceFieldComponent extends FieldType<FieldTypeConfig> {
  apiKey = 'sbjzn2u2n8gpth8u4r4t0f40cf5yz24f25q3bfamdzkukmo1';
  init: EditorComponent['init'] = {
    plugins: 'lists link image table code help wordcount',
  };
}
