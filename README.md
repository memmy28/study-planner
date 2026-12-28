# study-planner
This is gonna be a website for a study planner.

- `frontend/`: React (Vite) with TypeScript, React Router, MUI Material, Phosphor Icons
- `backend/`: Express API in TypeScript with a SQLite database

## Setup (once)

Needs Node.js 22.18 or newer.

```
cd backend
npm install
cd ../frontend
npm install
```

### Google login

The login needs a free Google client ID.

1. Open https://console.cloud.google.com and create a project.
2. Go to **Google Auth Platform** and fill in the app name and your email. Choose **External** as the audience.
3. Under **Audience**, add your own Google address as a test user.
4. Under **Clients**, create a client of type **Web application**.
5. Under **Authorized JavaScript origins**, add both `http://localhost` and `http://localhost:2400`.
6. Copy the client ID (it ends in `.apps.googleusercontent.com`).
7. Copy `backend/.env.example` to `backend/.env` if it does not exist yet, and paste the ID after `GOOGLE_CLIENT_ID=`.
8. Restart the backend.

You do not need the client secret.

## Run

Use two terminals, both starting in the project folder.

Terminal 1:

```
cd backend
npm run dev
```

Terminal 2:

```
cd frontend
npm run dev
```

Then open http://localhost:2400.

## Start from the desktop

Run this once in PowerShell, in the project folder. It adds a shortcut to your desktop:

```
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath("Desktop"))\Study Planner.lnk")
$shortcut.TargetPath = "$PSHOME\powershell.exe"
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$PWD\scripts\start.ps1`" -Open"
$shortcut.IconLocation = "$PWD\scripts\study-planner.ico"
$shortcut.WindowStyle = 7
$shortcut.Save()
```

A double-click starts both servers in the background and opens the app in your browser. The servers still pick up code changes. Servers that are already running are left alone.

- Stop them: click **App beenden** in the settings, which also closes the browser tab, or run `powershell -ExecutionPolicy Bypass -File scripts/stop.ps1`. Do this before using the two terminals above. Closing the browser does not stop them.
- Start them without opening the browser: `powershell -ExecutionPolicy Bypass -File scripts/start.ps1`
- Logs: `%LOCALAPPDATA%\study-planner`

## Check types

`npm run dev` does not stop on type errors. Your editor shows them, or run:

- `npm run typecheck` in `backend`
- `npm run build` in `frontend`

## Where data is stored

In `backend/data/study-planner.db`, created the first time the backend starts.
It is not committed to git. Delete the file to start with an empty database.

Tables: `study_courses`, `semester` (each belongs to one study course), `users` (with their active study course), `user_study_courses` (which study courses a user has), `module`, `module_semester` (which semesters a module runs in), `professor`, `lecture`, `grade` (one attempt at a module), `grading_part`, `sessions` (who is logged in), `tasks` (each task belongs to a user and a study course, and optionally to a module), `note_section` (the note areas of a module), `note`, `note_file` (uploaded images and documents, stored inside the database), `link` (each belongs to a user and a study course).

The text of a note is stored as JSON in the format of the Tiptap editor. Drawings are part of that JSON: each line is stored with its color, size and points. A note can have at most 5 MB, not counting its files. Lists such as the notes of a section are not stored as arrays: each note stores the ID of its section, and the API builds the array. The details of a task are also stored as a note, which has the ID of the task instead of a section.

## API

All `/api/app`, `/api/user`, `/api/tasks`, `/api/modules`, `/api/note-sections`, `/api/notes`, `/api/files`, `/api/grading-parts`, `/api/links`, `/api/professors`, `/api/semesters` and `/api/study-courses` routes need a login.

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/auth/session` | The logged-in user, or `null` |
| POST | `/api/auth/google` | Log in with a Google token |
| POST | `/api/auth/logout` | Log out |
| POST | `/api/app/stop` | Stop the backend and the frontend (runs `scripts/stop.ps1`) |
| PATCH | `/api/user` | Change your display name (`displayName`, empty for your Google first name) |
| POST | `/api/study-courses` | Add a study course (`name`) |
| PATCH | `/api/study-courses/:id` | Rename a study course |
| POST | `/api/study-courses/:id/activate` | Switch to a study course |
| DELETE | `/api/study-courses/:id` | Delete a study course without semesters, including its tasks and links |
| POST | `/api/semesters` | Add a semester (`studyCourseId`, `kind`, `year`, `startDate`, `endDate`) |
| PUT | `/api/semesters/:id` | Change a semester |
| DELETE | `/api/semesters/:id` | Delete a semester and the modules that only run in it |
| GET | `/api/modules` | List modules with their lectures and grades |
| POST | `/api/modules` | Add a module |
| GET | `/api/modules/:id` | Get one module |
| PUT | `/api/modules/:id` | Change a module |
| PATCH | `/api/modules/:id` | Change only the status of a module (`status`) |
| DELETE | `/api/modules/:id` | Delete a module with its tasks, notes and files |
| GET | `/api/modules/:id/note-sections` | List the note sections with their notes and files |
| POST | `/api/modules/:id/note-sections` | Add a note section (`name`) |
| PUT | `/api/modules/:id/note-sections/order` | Change the order of the note sections (`ids`) |
| PATCH | `/api/note-sections/:id` | Rename a note section |
| DELETE | `/api/note-sections/:id` | Delete a note section with its notes and files |
| POST | `/api/note-sections/:id/notes` | Add an empty note |
| GET | `/api/notes/:id` | Get one note with its content |
| PATCH | `/api/notes/:id` | Change a note (`title`, `content`) |
| DELETE | `/api/notes/:id` | Delete a note with its files |
| POST | `/api/notes/:id/files?name=…` | Upload a file (the request body, at most 50 MB) |
| DELETE | `/api/notes/:id/unused-files` | Delete files that were removed from the details of a task |
| GET | `/api/files/:id` | Open a file |
| DELETE | `/api/files/:id` | Delete a file and remove it from the notes |
| PATCH | `/api/grading-parts/:id` | Tick off a grading part (`done`) |
| GET | `/api/links` | List the links of the active study course |
| POST | `/api/links` | Add a link (`title`, `url`) |
| DELETE | `/api/links/:id` | Delete a link |
| GET | `/api/professors` | List your professors |
| GET | `/api/tasks` | List tasks of the active study course, or of one module with `?moduleId=` |
| POST | `/api/tasks` | Create a task (`title`, `subject`, `dueDate`, `important`, `moduleId`) |
| PATCH | `/api/tasks/:id` | Change a task |
| DELETE | `/api/tasks/:id` | Delete a task |
