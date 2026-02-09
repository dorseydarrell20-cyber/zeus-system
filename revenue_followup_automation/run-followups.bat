@echo off
REM Revenue Follow-up Automation - Quick Run
REM Usage:
REM   run-followups.bat          Run all pending follow-ups
REM   run-followups.bat --check  Check what's due

cd /d "%~dp0"
node followup-scheduler.js %*
pause
