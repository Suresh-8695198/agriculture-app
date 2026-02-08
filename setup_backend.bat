@echo off
if not exist "backend" mkdir backend
cd backend
python -m venv venv
call venv\Scripts\activate.bat
echo Installing dependencies...
pip install django djangorestframework psycopg2-binary django-cors-headers djangorestframework-simplejwt firebase-admin
echo Creating project...
django-admin startproject agriconnect_backend .
python manage.py startapp accounts
echo Backend setup complete.
