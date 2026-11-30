@echo off
cd /d "%~dp0\.."
if "%BOOST_ROOT%"=="" set "BOOST_ROOT=C:\Users\pryce\boost_1_92_0"
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" || exit /b 1
cmake --build alfa\build --config Release || exit /b 1
echo.
echo === --help ===
alfa\build\Release\ksiegowosc-alfa.exe --help
echo === --demo ===
alfa\build\Release\ksiegowosc-alfa.exe --demo
echo === ctest ===
ctest --test-dir alfa\build -C Release --output-on-failure
exit /b 0
