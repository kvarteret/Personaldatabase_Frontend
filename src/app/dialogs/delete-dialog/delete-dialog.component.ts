import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material';

@Component({
    moduleId: module.id,
    selector: 'app-delete-dialog',
    templateUrl: 'delete-dialog.component.html',
    styleUrls: ['delete-dialog.component.scss']
})
export class DeleteDialogComponent {
    constructor( @Inject(MAT_DIALOG_DATA) public entityName: string) { }
}
