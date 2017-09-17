import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    moduleId: module.id,
    selector: 'app-delete-dialog',
    templateUrl: 'delete-dialog.component.html',
    styleUrls: ['delete-dialog.component.scss']
})
export class DeleteDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public entityName: string) { }
}
