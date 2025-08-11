import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss'
})
export class AlertComponent {
  constructor(
    public dialogRef: MatDialogRef<AlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title?: string; message: string }
  ) { }

  /**
   * 
   * @param isConfirm 
   */
  close(isConfirm: boolean) {
    this.dialogRef.close(isConfirm);
  }
}
