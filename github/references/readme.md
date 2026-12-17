# README guide

The README is the first page people see of the project. A visitor should learn, in this order: what it looks like, who made it, what it does, and how it was built.

Write it in plain English. Use short sentences and concrete facts.

## Structure

```markdown
# <Project name>: <what it is in a few words>

![<what the image shows>](<path inside the repository>)

## About the author

<Name, what they do, and why they made this project, in 1 or 2 sentences>

**Live site:** [<domain>](<url>)

---

## About the project
<The goal and the problem it solves, in 2 or 3 short paragraphs>

### <Sections / Modules / Screens / Commands>
<Table: name and what it does>

## Features
<5 to 8 bullets: bold feature name, then what it does for the person using it>

## <Performance / Security / Technical highlights>
<Only if there is real work to show>

## Tech stack

## Project structure
<Short tree with a note for each folder>

## Run it locally
<Requirements, install command, run command, build command>

## Credits
```

Ask the user once how they want to be introduced, and leave "About the author" out if they prefer. Drop any section that would be empty.

## What to highlight by project type

| Type | Main section | Show |
| --- | --- | --- |
| Landing page or website | Sections | Design idea, animations, phone version, speed |
| Web system or dashboard | Modules | User roles, main workflow, database, login and permissions |
| Mobile or desktop app | Screens | Supported platforms, offline use, how to install |
| API or backend | Endpoints | Request and response example, authentication, database |
| Script, bot or automation | Commands or steps | What it saves, example input and output, how to configure it |
| Game | Gameplay | Controls, levels, engine |
| Data or AI project | Workflow | Data source, method, results that were really measured |

## Rules

- **Only true facts.** Check versions in `package.json`, `requirements.txt` or the equivalent. Do not invent users, results, speed numbers or years of experience.
- **The run commands must work.** Read the project's scripts, and try them when possible.
- **Image.** Use a real screenshot or the project's share image, stored inside the repository. Use none rather than a broken or unrelated one.
- **Configuration.** If keys are needed, name the variables and point to `.env.example`. Never write values.
- **Privacy.** Leave out the user's email, phone, full name and paths on their computer. Client details go in only if they are already public.
- **Credits.** Name who owns the brand, photos or data.
- **AI assistance.** Follow what the user says about crediting tools. Never state something false about how the project was made.
- **License.** Add one only if the user chooses it.

## Repository description

One line in English, without the user's name: what it is, for whom, and the main technology.

Example: `Cinematic landing page for a tattoo artist, built with React, Vite and a custom scroll animation engine`
