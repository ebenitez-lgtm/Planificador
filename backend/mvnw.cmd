@echo off
setlocal
set "MAVEN_PROJECTBASEDIR=%~dp0"
 REM Quitar barra final para que -D no rompa la linea de comando en Windows
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set "MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%"
cd /d "%MAVEN_PROJECTBASEDIR%"
set "WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"

if not exist "%WRAPPER_JAR%" (
    echo.
    echo No se encontro el Maven Wrapper. Ejecuta primero:
    echo   .\setup-wrapper.ps1
    echo.
    exit /b 1
)

java -cp "%WRAPPER_JAR%" "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" org.apache.maven.wrapper.MavenWrapperMain %*
endlocal
