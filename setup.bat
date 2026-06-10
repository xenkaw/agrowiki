@echo off
copy .env.example .env
npm install
npm run db:setup
pause
