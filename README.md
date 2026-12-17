# Claude Skills: My Collection of Skills for Claude Code

## Hi, I'm Nickolas 👋

I'm a systems engineer. I build websites, web systems and applications.

These are skills I created for [Claude Code](https://claude.com/claude-code). A skill is a folder of instructions, templates and scripts that teaches Claude how to do a specific job the same way every time. Each one works on its own, so you can install only what you need.

---

## Skills

| Skill | Command | What it does |
| --- | --- | --- |
| [**ln-animada**](ln-animada) | `/ln-animada` | Builds an animated landing page for a business, ready to publish |
| [**github**](github) | `/github` | Publishes a project to GitHub with a safety check and a README |

The skills are written in Spanish, and each folder has its own README in English.

## Install a skill

1. Download this repository.
2. Copy the folder of the skill you want into `.claude/skills` inside your user folder.
3. Open Claude Code and type the command, such as `/github`.

On Windows, with PowerShell, from the folder of this repository:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse .\ln-animada "$env:USERPROFILE\.claude\skills\"
```

The helper scripts use PowerShell and were made for Windows.

## Project structure

```text
.
├── ln-animada/
│   ├── SKILL.md       Instructions for Claude
│   ├── assets/        Page templates (React and static)
│   ├── references/    Detailed guides
│   └── scripts/       Image and packaging tools
└── github/
    ├── SKILL.md
    ├── references/    README guide
    └── scripts/       Safety checker
```
