@echo off
setlocal
set "OPENCLAW_STATE_DIR=%~dp0Rose\state"
set "OPENCLAW_CONFIG_PATH=%OPENCLAW_STATE_DIR%\openclaw.json"
node "%~dp0.runtime\node_modules\openclaw\openclaw.mjs" %*
