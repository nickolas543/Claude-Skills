---
name: github
description: Sube cualquier proyecto a GitHub con un README profesional en inglés. Cubre todo el proceso, sea página web, sistema, app, API, script, bot o juego - revisar claves, crear .gitignore, instalar Git y GitHub CLI si faltan, iniciar sesión, crear el repositorio, subir y verificar. También actualiza un proyecto que ya está en GitHub o rehace su README. Usala siempre que el usuario diga "súbelo a github", "sube este proyecto", "actualiza el github", "hazme el readme", "repositorio" o "repo", aunque no nombre la skill.
---

# Subir un proyecto a GitHub

El resultado es un repositorio ordenado, sin claves, con un README en inglés listo para mostrar.

No des por hecho que el usuario sabe usar Git: háblale en su idioma, con palabras simples y sin jerga, y hazle solo las preguntas que cambian el resultado. El README, la descripción del repositorio y los commits van en inglés, salvo que el usuario pida otro idioma.

## 1. Revisar la carpeta

Corre el revisor en la raíz del proyecto. Solo lee, no cambia nada:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.claude\skills\github\scripts\revisar.ps1" -Ruta "<carpeta del proyecto>"
```

Informa si están Git y GitHub CLI, la cuenta conectada, si ya hay repositorio, posibles claves (archivo y línea, nunca el valor), datos personales y archivos grandes.

La raíz es la carpeta que contiene todo el proyecto, no una subcarpeta como `react/`. Si una carpeta de arriba ya es un repositorio, avisa antes de crear otro adentro.

Si hay archivos que sobran, menciónalos, pero borra solo si el usuario lo pide, y hacia la Papelera.

## 2. Proteger las claves

Esto va antes de cualquier `git add`, porque lo que entra en un commit queda en el historial aunque después se borre.

- Crea o completa `.gitignore` según el proyecto: claves y configuración privada (`.env`, `*.key`, `*.pem`, credenciales), dependencias (`node_modules/`, `.venv/`, `vendor/`), lo que se genera solo (`dist/`, `build/`, `__pycache__/`), zips, bases de datos locales y `.claude/`.
- Un `.env` sin secretos que el proyecto necesita para compilar sí puede subirse. Mira solo los nombres de las variables; si alguno parece clave, ignóralo y crea un `.env.example` sin valores.
- Pregunta al usuario si quiere publicar el material de trabajo (notas internas, borradores, archivos de configuración de asistentes). Si prefiere dejarlo solo en su compu, anótalo en `.git/info/exclude` (después de `git init`).
- No abras ni muestres archivos de claves. Si una clave está escrita dentro del código, detente: hay que pasarla a un archivo ignorado antes de subir.
- Si una clave ya se subió alguna vez, quitarla del archivo no alcanza: el usuario tiene que anularla y crear otra.
- GitHub rechaza archivos de más de 100 MB.

## 3. Escribir el README

Lee `references/readme.md` y sigue esa estructura. Antes, estudia el proyecto de verdad (archivos, dependencias, scripts, textos), porque todo lo que diga tiene que ser cierto.

Si ya existe un README del usuario, léelo y conserva lo que sirva en vez de pisarlo.

## 4. Preparar Git y la sesión

**Si faltan programas**, pide permiso y después instala:

```powershell
winget install --id Git.Git -e --source winget --silent --accept-package-agreements --accept-source-agreements
winget install --id GitHub.cli -e --source winget --silent --accept-package-agreements --accept-source-agreements
```

Recién instalados no aparecen en la sesión abierta. Actualiza el PATH al inicio de cada comando:

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
```

**Si no hay sesión**, abre el inicio en la terminal visible del usuario (es interactivo) y guíalo paso a paso:

```powershell
& "C:\Program Files\GitHub CLI\gh.exe" auth login --hostname github.com --git-protocol https --web
```

Contesta `Y`, copia el código, presiona Enter y autoriza en el navegador. Lo hace él: no pidas el código ni la contraseña.

**Autor de los commits.** Usa el correo privado de GitHub, porque el real quedaría visible en cada commit. Configúralo solo en este repositorio:

```powershell
$login = gh api user --jq .login
$id = gh api user --jq .id
git config user.name "<nombre que el usuario quiera mostrar>"
git config user.email "$id+$login@users.noreply.github.com"
```

## 5. Subir

Antes de crear el repositorio, el usuario tiene que haber aprobado el nombre y si es privado o público. Si no dijo nada de la visibilidad, propón privado: pasarlo a público es fácil, pero lo que ya se vio no se puede deshacer.

**Proyecto nuevo:**

```powershell
git init -b main
git config core.autocrlf false
git add -A
git ls-files          # revisar la lista: ninguna clave, ni dependencias, ni zips
git commit -m "Add <project>"
gh repo create <nombre> --private --source . --remote origin --push --description "<una línea en inglés>"
gh repo edit --homepage "<dirección publicada>"   # solo si el proyecto está en línea
```

El nombre va en minúsculas y con guiones. Si `gh repo view <nombre>` muestra que ya existe, pregunta si es el mismo proyecto antes de seguir.

**Proyecto que ya está en GitHub:** corre `git fetch` y `git status`, revisa los cambios, actualiza el README si cambió algo que describe, haz un commit con un mensaje que diga qué cambió y `git push`. Si GitHub tiene cambios que no están en la compu, tráelos primero. No uses `--force`: borra trabajo.

**Hacerlo público:** solo si el usuario lo pide claramente. Vuelve a correr el revisor antes.

```powershell
gh repo edit <usuario>/<nombre> --visibility public --accept-visibility-change-consequences
```

## 6. Verificar y entregar

Comprueba que el commit local y el de GitHub coincidan (`git rev-parse HEAD` y `git ls-remote origin main`) y que la visibilidad sea la acordada.

Entrega: el enlace, si es privado o público, qué cuenta el README y qué quedó afuera por seguridad. Si el proyecto está publicado en Netlify u otro lado, aclara si subir a GitHub actualiza esa página o no. Si es público, recuérdale que puede destacarlo en su perfil con **Customize your pins**.

## Detalles de Windows PowerShell 5.1

- `gh --jq` falla con comillas dobles adentro: pide un dato por llamada (`--jq .login`).
- No uses `2>&1` con git o gh: escriben su progreso en stderr y parece un error.
- Escribe los archivos en UTF-8, para no romper los acentos.
