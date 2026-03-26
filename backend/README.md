# Segundo Cerebro – API (backend)

API REST en **Java 21** con **Spring Boot 3**. Sin IDE: solo terminal.

## Requisito

- **Java 21** (o superior)

  En Windows (PowerShell como admin):
  ```powershell
  winget install EclipseAdoptium.Temurin.21.JDK
  ```
  Cierra y vuelve a abrir la terminal. Comprueba:
  ```powershell
  java -version
  ```

## Primera vez: configurar Maven Wrapper

No hace falta instalar Maven. Desde la carpeta `backend`:

```powershell
cd c:\Users\User006\Planificador\backend
.\setup-wrapper.ps1
```

Eso descarga el Maven Wrapper (una sola vez). Si PowerShell se queja de ejecución de scripts:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## Arrancar la API

Siempre desde la carpeta `backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

La primera vez descargará dependencias (puede tardar un poco). Cuando arranque, verás algo como `Started PlanificadorApplication`.

Prueba en el navegador: **http://localhost:8080/api/health**

## Otros comandos útiles

- Compilar sin ejecutar: `.\mvnw.cmd clean package`
- Ejecutar tests: `.\mvnw.cmd test`
- Crear JAR: `.\mvnw.cmd clean package` → el JAR queda en `target\api-0.0.1-SNAPSHOT.jar`

## Resumen

| Qué quieres       | Comando                          |
|-------------------|----------------------------------|
| Solo Java 21      | `winget install EclipseAdoptium.Temurin.21.JDK` |
| Configurar wrapper (una vez) | `.\setup-wrapper.ps1`            |
| Arrancar la API   | `.\mvnw.cmd spring-boot:run`     |

No hace falta instalar Maven ni un IDE.
