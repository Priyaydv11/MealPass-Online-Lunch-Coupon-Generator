# MealPass — Lunch Coupon Generator

MealPass is a campus dining application with a React + JavaScript frontend and Django REST Framework + MySQL backend.

## Project structure
- `frontend/` — React JSX, Vite, normal CSS, responsive student/admin interface.
- `backend/` — Django REST API, JWT authentication, MySQL models and coupon redemption.

## Run the project
Open two terminals.

### Backend
Follow `backend/README.md`. Create the MySQL database (or set `DB_ENGINE=sqlite`), configure `backend/.env`, install requirements, run `python manage.py migrate` and start Django on port 8000.

### Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

Optional frontend API URL: create `frontend/.env` with `VITE_API_URL=http://127.0.0.1:8000/api`.

## Roles
- Students register from the public registration page and can generate and view their own meal coupons.
- Admins are created with `python manage.py createsuperuser` (superusers automatically get `role=admin`); they can view students, review records, see dashboard totals and redeem coupon codes.

## Coupon rules
A coupon is valid for four hours from generation. The API returns an existing unexpired active coupon rather than creating a second active coupon for the same student. Expired coupons are marked expired and a coupon can be redeemed only once by an admin.

## Important before deployment
Set a strong `DJANGO_SECRET_KEY`, `DEBUG=False`, production `ALLOWED_HOSTS`, secure HTTPS, database backups and appropriate email/password-reset configuration. This starter does not include a production QR camera scanner, payment processing, meal inventory or email notifications; QR verification accepts the pass code or the QR value pasted/typed by dining staff (a hardware QR scanner that types into the field works too).
