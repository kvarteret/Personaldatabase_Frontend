export class Constants {
    static CurrentUser = 'CurrentUser';
    static Username = 'Username';
    static Password = 'Password';
    static Authorization: 'Authorization';
    static ADMIN = 'Administrator';
    static GRUPPEADMIN = 'Gruppeadministrator';
    static TILSKUER = 'Tilskuer';

    static baseUrl = 'http://localhost:5000/api/';
    // static baseUrl = 'http://dev.duodomain.no/api/';

    static thumbTimerBuffer = 900;
    static thumbTimerDelay = 1200;
}

export class TokenConstants {
    static AccessToken = 'AccessToken';
    static RefreshToken = 'RefreshToken';
    static Expiration = 'Expiration';
}

export class AuthFeedbackConstants {
    static InvalidSession = 'Brukerøkten er ikke lenger gyldig.';
    static AccessDenied = 'Du har ikke tilgang til denne siden.';
}
