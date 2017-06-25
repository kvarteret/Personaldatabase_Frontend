import { Component, Inject } from '@angular/core';
import { MD_DIALOG_DATA } from '@angular/material';

@Component({
    selector: 'app-delete-paarorende-dialog',
    templateUrl: 'delete-paarorende.html',
    styleUrls: ['delete-paarorende.scss']
})

export class DeletePaarorendeDialogComponent {
    constructor( @Inject(MD_DIALOG_DATA) public data: any) { }
}
