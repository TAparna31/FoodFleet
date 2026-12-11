# FoodFleet frontend

This is the JavaScript-only React app for the FoodFleet Django API.

The client uses React Router for its home, restaurant, menu-item details, and
bag pages. Tailwind CSS provides the styling utilities. Shared restaurant,
menu, cart, and authentication state lives in the app context.

Routes:

- `/` — restaurant discovery and available dishes
- `/restaurants/:restaurantId` — a restaurant's menu
- `/items/:itemId` — menu item details
- `/cart` — bag and order checkout

## Run locally

1. From the project root, start Django:

   ```powershell
   .\venv\Scripts\python.exe backend\manage.py runserver
   ```

2. In a second terminal, install the frontend dependencies and start Vite:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite. Its `/api` requests are proxied to
   `http://127.0.0.1:8000`. Set `DJANGO_BACKEND_URL` before starting Vite to
   proxy to a different Django server.

The app loads restaurants and menu items without authentication. Creating an
account or signing in uses the Django token endpoint; placing an order uses the
authenticated Django orders endpoint. The app keeps the access token in browser
local storage.
