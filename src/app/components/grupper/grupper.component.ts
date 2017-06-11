import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { DeleteGruppeDialog } from './../../dialogs/delete-gruppe/delete-gruppe.component';
import { GrupperService } from './../../services/grupper.service';
import { Grupper } from './../../models/grupper';

@Component({
    selector: 'app-grupper',
    templateUrl: './grupper.component.html',
    styleUrls: ['./grupper.component.scss']
})
export class GrupperComponent implements OnInit {
    grupper: Grupper[];
    activeGrupper: Grupper[] = [];
    inactiveGrupper: Grupper[] = [];
    constructor(
        public dialog: MdDialog,
        private gs: GrupperService
    ) { }

    ngOnInit() {
        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(result => {
            this.grupper = result;
        });
        this.sortGrupper(this.grupper); 
    }

    sortGrupper(grupper: Grupper[]){
        for(var i = 0; i < grupper.length; i++){
            if(grupper[i].aktiv){
                this.activeGrupper.push(grupper[i]); 
            }
            else{
                this.inactiveGrupper.push(grupper[i]); 
            }
        }
    }

    deleteGruppe(gruppe: Grupper) {

    }
    openDeleteGroupDialog(gruppe: any) {
        let dialogRef = this.dialog.open(DeleteGruppeDialog, {
            data: gruppe
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deleteGruppe(gruppe) };
        });
    }
}
