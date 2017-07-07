import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-fil-dialog',
    templateUrl: 'delete-fil.html',
    styleUrls: ['delete-fil.scss']
})

export class DeleteFilDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
