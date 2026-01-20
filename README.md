# KvarteretFrontend

Kvarteret front-end for interdatabase, connected to (https://github.com/kvarteret/Personaldatabase_Backend)

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 1.0.0.

## Requirements

- nvm
- node 14 `nvm install 14`
- angular cli `npm i -g @angular/cli@1`
  https://v5.angular.io/guide/quickstart

## First run:

Run these commands in terminal in this folder.

```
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
5. `npm i -g @angular/cli@1`
6. `npm install`
7. `ng serve`

Nå skal du ha prosjektet kjørende på `http://localhost:4200/`

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive/pipe/service/class/module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `-prod` flag for a production build.

## Docker (ARM Macs / ARM Linux)

This project depends on legacy `node-sass`, which does not build on arm64. Until the toolchain is upgraded, build the image as `linux/amd64`:

```bash
docker build --platform linux/amd64 -t kvarteret-frontend .
```

Run it with:

```bash
docker run --platform linux/amd64 -p 8080:80 kvarteret-frontend
```
