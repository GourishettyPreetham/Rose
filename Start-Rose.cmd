@echo off
cd /d "%~dp0"
node -e "process.exit(/^26\./.test(process.versions.node) && parseInt(process.versions.node.split('.')[1])>=1?0:1)" || (echo Install Node.js 26 with npm first. & pause & exit /b 1)
if not exist "Rose\state\openclaw.json" goto setup
if not exist ".runtime\node_modules\openclaw\openclaw.mjs" goto setup
if not exist "Rose\desktop\node_modules\mammoth" goto setup
goto run
:setup
call npm install --prefix .runtime --no-audit --no-fund --save-exact openclaw@2026.11.6 ws@8.22.0 @modelcontextprotocol/sdk@1.32.1 || goto fail
call npm ci --prefix Rose\desktop --no-audit --no-fund || goto fail
powershell -NoProfile -ExecutionPolicy Bypass -File "Rose\Repair-Computer-Control.ps1" || echo Computer control compatibility patch unavailable.
node Rose\setup.mjs || goto fail
powershell -NoProfile -ExecutionPolicy Bypass -File "Enter-Rose-Keys.ps1"
:run
node Rose\Launch-Rose.mjs || goto fail
exit /b 0
:fail
echo Setup or launch failed. See the output above and Rose\state logs.
pause
exit /b 1

