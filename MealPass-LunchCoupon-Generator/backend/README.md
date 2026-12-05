# MealPass Django backend

## 1. Requirements
- Python 3.10+
- MySQL Server running locally **or** use the built-in SQLite mode (no MySQL needed)

For MySQL, create the database once:
```sql
CREATE DATABASE mealpass_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Setup (Windows PowerShell)
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```
Edit `.env`:
- MySQL: set `DB_PASSWORD` (and `DB_USER` if not `root`).
- No MySQL installed: set `DB_ENGINE=sqlite`.

The database driver is PyMySQL (pure Python, no C compiler needed). If `mysqlclient` is installed it is used instead.

## 3. Create tables and admin
```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
Superusers automatically get `role=admin`, so they see the admin workspace when they sign in on the frontend with their **email** and password.
To promote an existing student account, open `http://127.0.0.1:8000/admin/`, edit the user and set `role` to `admin`.

API base: `http://127.0.0.1:8000/api/`.
- Coupons last four hours; a student with an unexpired active coupon gets the same coupon back.
- Admin verification accepts either the printed code (`MP-XXXXXXXX`) or the value encoded in the QR, and redeems a coupon only once.
