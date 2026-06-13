import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-magic-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './magic-form-dialog.component.html',
  styleUrl: './magic-form-dialog.component.scss'
})
export class MagicFormDialogComponent {
  weddingForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<MagicFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.weddingForm = this.fb.group({
      brideName: [data?.brideName || '', Validators.required],
      groomName: [data?.groomName || '', Validators.required],
      eventDate: [data?.eventDate || '', Validators.required],
      eventVenue: [data?.eventVenue || '', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.weddingForm.valid) {
      this.dialogRef.close(this.weddingForm.value);
    }
  }
}
