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

## Check types

`npm run dev` does not stop on type errors. Your editor shows them, or run:

- `npm run typecheck` in `backend`
- `npm run build` in `frontend`

## Where data is stored

In `backend/data/study-planner.db`, created the first time the backend starts.
It is not committed to git. Delete the file to start with an empty database.

Tables: `study_courses`, `semester` (each belongs to one study course), `users` (with their active study course), `user_study_courses` (which study courses a user has), `module`, `module_semester` (which semesters a module runs in), `professor`, `lecture`, `grade` (one attempt at a module), `grading_part`, `sessions` (who is logged in), `tasks` (each task belongs to a user and a study course).

## API

All `/api/user`, `/api/tasks`, `/api/modules`, `/api/grading-parts`, `/api/professors`, `/api/semesters` and `/api/study-courses` routes need a login.

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/auth/session` | The logged-in user, or `null` |
| POST | `/api/auth/google` | Log in with a Google token |
| POST | `/api/auth/logout` | Log out |
| PATCH | `/api/user` | Change your display name (`displayName`, empty for your Google first name) |
| POST | `/api/study-courses` | Add a study course (`name`) |
| PATCH | `/api/study-courses/:id` | Rename a study course |
| POST | `/api/study-courses/:id/activate` | Switch to a study course |
| DELETE | `/api/study-courses/:id` | Delete a study course without semesters, including its tasks |
| POST | `/api/semesters` | Add a semester (`studyCourseId`, `kind`, `year`, `startDate`, `endDate`) |
| PUT | `/api/semesters/:id` | Change a semester |
| DELETE | `/api/semesters/:id` | Delete a semester and the modules that only run in it |
| GET | `/api/modules` | List modules with their lectures and grades |
| POST | `/api/modules` | Add a module |
| GET | `/api/modules/:id` | Get one module |
| PUT | `/api/modules/:id` | Change a module |
| DELETE | `/api/modules/:id` | Delete a module |
| PATCH | `/api/grading-parts/:id` | Tick off a grading part (`done`) |
| GET | `/api/professors` | List your professors |
| GET | `/api/tasks` | List tasks of the active study course |
| POST | `/api/tasks` | Create a task (`title`, `subject`, `dueDate`) |
| PATCH | `/api/tasks/:id` | Change a task |
| DELETE | `/api/tasks/:id` | Delete a task |
