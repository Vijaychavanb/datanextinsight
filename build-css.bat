@echo off
REM Build Tailwind CSS
REM This script compiles Tailwind CSS from input.css to style.css

cd /d "%~dp0"
echo Building Tailwind CSS...
npx tailwindcss -i ./public/css/input.css -o ./public/css/style.css

if errorlevel 1 (
    echo Error building Tailwind CSS
    exit /b 1
) else (
    echo Tailwind CSS build complete!
    echo Output: public/css/style.css
)
