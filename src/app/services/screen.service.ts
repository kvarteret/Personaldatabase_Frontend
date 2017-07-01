
import { Injectable, OnInit } from '@angular/core';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';


@Injectable()
export class ScreenService implements OnInit {
    width: number;
    private dataStore: {
        smallScreen: boolean
    };

    smallScreen: Observable<boolean>;
    private _smallScreen: BehaviorSubject<boolean>;

    constructor(
    ) {
        this.dataStore = {
            smallScreen: false
        };

        this._smallScreen = new BehaviorSubject<boolean>(null);
        this.smallScreen = this._smallScreen.asObservable();

    }

    ngOnInit() {
        this.checkForScreenSize();
    }

    alterSmallScreenBool(small: boolean) {
        if (small !== this.dataStore.smallScreen) {
            this.dataStore.smallScreen = small;
            this._smallScreen.next(Object.assign({}, this.dataStore).smallScreen);
        }
    }

    checkForScreenSize() {
        const width = document.body.clientWidth;
        if (width <= 1149) {
            this.dataStore.smallScreen = true;
        }
        if (width >= 1150) {
            this.dataStore.smallScreen = false;
        }
        this._smallScreen.next(Object.assign({}, this.dataStore).smallScreen);
    }

}
