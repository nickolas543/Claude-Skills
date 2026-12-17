# github: Publish Projects to GitHub

A Claude Code skill that takes a project from a local folder to a clean GitHub repository, with a professional README.

## What it does

1. **Checks the folder** for keys, personal data and large files, without showing the value of any key.
2. **Protects private files** with a `.gitignore` before the first commit.
3. **Writes the README** after studying the real project.
4. **Creates the repository** and uploads the project, as private unless you choose public.
5. **Verifies** that GitHub has the same version as the computer.

It also updates projects that are already on GitHub.

## Use it

```text
/github
```

It needs [Git](https://git-scm.com) and [GitHub CLI](https://cli.github.com). If they are missing, the skill offers to install them.

The README structure lives in `references/readme.md`, so you can adapt it to your style.

## Run the checker on its own

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\revisar.ps1 -Ruta "C:\my\project"
```

## Contents

| Path | What it holds |
| --- | --- |
| `SKILL.md` | The full process for Claude |
| `references/readme.md` | Structure and rules for the README |
| `scripts/revisar.ps1` | Read-only safety checker |
