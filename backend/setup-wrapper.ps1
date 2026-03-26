# Ejecuta esto UNA VEZ (solo necesitas Java 21 instalado).
# Descarga el jar del Maven Wrapper para poder usar .\mvnw.cmd sin instalar Maven.

$wrapperDir = Join-Path $PSScriptRoot ".mvn\wrapper"
$jarPath = Join-Path $wrapperDir "maven-wrapper.jar"
$url = "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar"

if (Test-Path $jarPath) {
    Write-Host "El wrapper ya existe. Puedes usar: .\mvnw.cmd spring-boot:run"
    exit 0
}

New-Item -ItemType Directory -Force -Path $wrapperDir | Out-Null
Write-Host "Descargando Maven Wrapper..."
Invoke-WebRequest -Uri $url -OutFile $jarPath -UseBasicParsing
Write-Host "Listo. Ahora ejecuta: .\mvnw.cmd spring-boot:run"
Write-Host "O compilar: .\mvnw.cmd clean package"
