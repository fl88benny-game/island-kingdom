@echo off
setlocal
cd /d "%~dp0..\.."
set "SOCIAL_NODE=node"
where node >nul 2>nul
if errorlevel 1 set "SOCIAL_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
echo Open http://localhost:4173/preview-social-media.html
echo Keep this window open while using the preview.
"%SOCIAL_NODE%" server.mjs
pause
