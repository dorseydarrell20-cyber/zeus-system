@echo off
REM Notion Task Sync - Quick Run
REM Usage:
REM   notion-sync.bat --push      Push tasks to Notion
REM   notion-sync.bat --pull      Pull tasks from Notion
REM   notion-sync.bat --status    Check status
REM   notion-sync.bat --dry-run   Preview

cd /d "%~dp0"
node notion-sync.js %*
