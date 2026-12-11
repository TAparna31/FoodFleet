# FoodFleet

FoodFleet keeps the React client and Django API in separate folders:

- `frontend/` — React app written in JavaScript, powered by Vite.
- `backend/` — Django project, API apps, environment configuration, and SQLite database.

## Run locally

Set up the Python environment once:

```powershell
py -m venv venv
.\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

From the project root, start the backend:

```powershell
.\venv\Scripts\python.exe backend\manage.py runserver
```

In another terminal, start the frontend:

```powershell
Set-Location frontend
npm install
npm run dev
```

Vite proxies frontend `/api` requests to Django at `http://127.0.0.1:8000`.
The backend Python dependencies are listed in `backend/requirements.txt`.
Visit `http://127.0.0.1:8000/api/` for the API endpoint index.
