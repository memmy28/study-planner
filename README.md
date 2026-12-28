# study-planner
This is gonna be a website for a study planner.

- `frontend/`: React (Vite), MUI Material, Phosphor Icons
- `backend/`: Express API with a SQLite database

## Setup (once)

Needs Node.js 22.12 or newer.

```
cd backend
npm install
cd ../frontend
npm install
```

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

## Where data is stored

In `backend/data/study-planner.db`, created the first time the backend starts.
It is not committed to git. Delete the file to start with an empty database.

## API

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task (`title`, `subject`, `dueDate`) |
| PATCH | `/api/tasks/:id` | Change a task |
| DELETE | `/api/tasks/:id` | Delete a task |
