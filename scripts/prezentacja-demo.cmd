@echo off
chcp 65001 >nul
cd /d "%~dp0\.."
echo ============================================================
echo  PREZENTACJA — odpalam po kolei (Enter = nastepny krok)
echo  Folder: %CD%
echo ============================================================
pause

echo.
echo [1] REPO
git remote -v
pause

echo.
echo [2] BOOST HELP
alfa\build\Release\ksiegowosc-alfa.exe --help
if errorlevel 1 (
  echo BRAK EXE — buduje...
  call scripts\build-alfa.cmd
  alfa\build\Release\ksiegowosc-alfa.exe --help
)
pause

echo.
echo [3] BOOST VERSION
alfa\build\Release\ksiegowosc-alfa.exe --version
pause

echo.
echo [4] BOOST + JSON DEMO
alfa\build\Release\ksiegowosc-alfa.exe --demo
pause

echo.
echo [5] CTEST
ctest --test-dir alfa\build -C Release --output-on-failure
pause

echo.
echo [6] npm help + npm test (web)
call npm run help
call npm test
pause

echo.
echo GOTOWE. Dalej: przegladarka /faktury /vat /sprawozdania /pomoc
pause
