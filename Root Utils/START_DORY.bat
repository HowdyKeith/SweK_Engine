@echo off
REM START_DORY.bat - start NVIDIA's Dory 2.0 4B text model for SweK's "Dory" LLM backend, inside WSL 2.
REM The work is in WebGLEngine\tools\dory-serve.sh, and options pass through:  START_DORY.bat --loops 4
REM First run: it builds the server and downloads the model (3.4 GB). Then, in SweK: Settings, LLM / AI Models, Local LLM backend: dory.
REM Windows reaches the server at http://127.0.0.1:8081. The normal Windows NVIDIA driver is the only driver needed.

cd /d "%~dp0..\WebGLEngine\tools"

REM Ubuntu 24.04 if it is installed (NVIDIA has no CUDA 12 for newer ones), else the default Linux.
set "DISTRO="
wsl.exe -d Ubuntu-24.04 -e true >nul 2>nul
if "%errorlevel%"=="0" set "DISTRO=-d Ubuntu-24.04"

wsl.exe %DISTRO% -e bash ./dory-serve.sh %*
REM not "if errorlevel 1": wsl.exe reports its own failures as -1, which that misses
if not "%errorlevel%"=="0" (
    echo.
    echo Dory is not running. If the lines above are from [dory], they say what to do.
    echo If WSL or a Linux is missing, run this once, restart Windows, then start me again:
    echo     wsl --install -d Ubuntu-24.04
)
pause
