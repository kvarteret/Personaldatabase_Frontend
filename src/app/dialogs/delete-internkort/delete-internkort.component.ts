import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-internkort-dialog',
    templateUrl: 'delete-internkort.html',
    styleUrls: ['delete-internkort.scss']
})

export class DeleteInternkortDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
