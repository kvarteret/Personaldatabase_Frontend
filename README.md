# KvarteretFrontend

Kvarteret front-end for interdatabase, connected to (https://github.com/kvarteret/Personaldatabase_Backend)

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 1.0.0.

## Windows Setup

### 1. Installer Node.js og Angular CLI

Åpne PowerShell som Administrator og kjør:

```powershell
# Installer Chocolatey
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Installer Node.js
choco install nodejs-lts --version=14.21.3 --force

# Installer Angular CLI
npm install -g @angular/cli@1.5.0
```

### 2. Start prosjektet

Naviger til prosjektmappen og start:

```powershell
cd "path/to/Personaldatabase_Frontend/Personaldatabase_Frontend"
npm install
npm start
```

Gå til http://localhost:4200/ i nettleseren.

### 3. Koble til lokal backend (valgfritt)

Hvis du vil kjøre backend lokalt:

1. Følg instruksjonene i [Personaldatabase_Backend README](https://github.com/kvarteret/Personaldatabase_Backend)
2. Endre `src/app/constants.ts`:
   ```typescript
   static BaseUrl = 'http://localhost:5000/api/';
   ```
3. Logg inn med `admin` / `Password123`

## Fedora/Linux Setup

### Requirements
- nvm
- node 14 `nvm install 14`
- angular cli `npm i -g @angular/cli@1`

### First run
```bash
npm i -g @angular/cli@1
npm install
ng serve
```

Visit `http://localhost:4200/` in your browser.

### På Fedora
1. `sudo dnf update && sudo dnf install curl`
2. `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.1/install.sh | bash`
3. `source ~/.bash_profile`, og verifiser med `nvm --version`
4. Åpne terminalen i root-mappen for repoet
5. `nvm install 14` for å installere versjon 14 av NodeJS
6. `npm i -g @angular/cli@1`
7. `npm install`
8. `ng serve`

Nå skal du ha prosjektet kjørende på `http://localhost:4200/`

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive/pipe/service/class/module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `-prod` flag for a production build.
