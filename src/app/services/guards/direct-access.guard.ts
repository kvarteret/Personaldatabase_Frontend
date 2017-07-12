import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { SessionConstants } from 'app/constants';

@Injectable()
export class GroupGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedGroup) != null;
    }
}

@Injectable()
export class CourseGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedCourse) != null;
    }
}

@Injectable()
export class PersonGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedPerson) != null;
    }
}

@Injectable()
export class InternalCardGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedInternalCard) != null;
    }
}

@Injectable()
export class ContactGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedContact) != null;
    }
}

@Injectable()
export class PositionGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedPosition) != null;
    }
}

@Injectable()
export class UserGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedUser) != null;
    }
}

@Injectable()
export class GroupHistoryGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedGroupHistory) != null;
    }
}

@Injectable()
export class SemesterTransferGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.SelectedTransferHistory) != null;
    }
}

@Injectable()
export class LoggedInGuard implements CanActivate {

    canActivate() {
        return sessionStorage.getItem(SessionConstants.LoggedInUser) != null;
    }
}

export const DirectAccessGuards = [
    GroupGuard,
    CourseGuard,
    PersonGuard,
    InternalCardGuard,
    ContactGuard,
    PositionGuard,
    UserGuard,
    GroupHistoryGuard,
    SemesterTransferGuard,
    LoggedInGuard
];
