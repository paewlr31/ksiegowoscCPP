@echo off
REM Buduje ksiegowosc-alfa z Boost (Program_options + Multiprecision).
REM Wymaga: VS 2022, CMake, BOOST_ROOT

cd /d "%~dp0\.."
if "%BOOST_ROOT%"=="" set "BOOST_ROOT=C:\Users\pryce\boost_1_92_0"

echo BOOST_ROOT=%BOOST_ROOT%
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" || exit /b 1

if exist alfa\build rmdir /s /q alfa\build
cmake -S alfa -B alfa\build -DBOOST_ROOT="%BOOST_ROOT%" -DCMAKE_PREFIX_PATH="%BOOST_ROOT%\stage" || exit /b 1
cmake --build alfa\build --config Release || exit /b 1

echo.
echo OK. Uruchom:
echo   alfa\build\Release\ksiegowosc-alfa.exe --help
echo   alfa\build\Release\ksiegowosc-alfa.exe --demo
echo   ctest --test-dir alfa\build -C Release
exit /b 0
