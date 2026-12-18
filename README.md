# Servidor de Aplicaciones Bajo Estrés

## 1. Descripción del proyecto

Este proyecto implementa un entorno de servidor de aplicaciones utilizando Docker, PostgreSQL, pgAdmin, JupyterLab y Next.js 14 con TypeScript.

Su objetivo es analizar el comportamiento de un servidor bajo diferentes cargas de trabajo, monitorear el consumo de recursos del sistema y ejecutar un modelo de inteligencia artificial mientras los servicios se encuentran funcionando.

## 2. Tecnologías utilizadas

- Docker y Docker Compose.
- PostgreSQL 16.
- pgAdmin.
- JupyterLab.
- Python y PyTorch.
- Next.js 14.
- TypeScript.
- Node.js.
- Linux Ubuntu mediante WSL2.
- Herramientas de monitoreo: htop, vmstat, iostat y docker stats.

## 3. Arquitectura del sistema

El entorno está compuesto por cuatro servicios principales:

| Servicio | Función | Puerto |
|---|---|---|
| PostgreSQL | Base de datos | 5433 |
| pgAdmin | Administración de PostgreSQL | 5050 |
| Next.js | Aplicación web y dashboard | 3000 |
| JupyterLab | Entrenamiento y monitoreo de IA | 8888 |

Los servicios se comunican mediante la red interna creada por Docker Compose.

## 4. Requisitos del sistema

- Docker Desktop con integración WSL2.
- Docker Compose.
- Ubuntu en WSL2.
- Python.
- Conexión a Internet para descargar las imágenes y dependencias.
- Memoria RAM suficiente para ejecutar simultáneamente los servicios.

La configuración de entrenamiento se redujo para adaptarse a los recursos disponibles del computador.

## 5. Instalación y ejecución

Clonar el repositorio:

```bash
git clone https://github.com/andryunivalle/mini-proyecto-so-servidor-bajo-estres.git
```

Ingresar al directorio:

```bash
cd mini-proyecto-so-servidor-bajo-estres
```

Construir e iniciar los servicios:

```bash
docker compose up -d --build
```

Comprobar el estado de los contenedores:

```bash
docker compose ps
```

Para consultar los registros:

```bash
docker compose logs
```

## 6. Acceso a los servicios

Una vez iniciados los contenedores, se puede acceder a:

- Dashboard: http://localhost:3000
- pgAdmin: http://localhost:5050
- JupyterLab: http://localhost:8888/lab?token=servidor123

Credenciales de pgAdmin en la configuración de desarrollo:

- Correo: admin@servidor.com
- Contraseña: admin123

Configuración de conexión de PostgreSQL:

- Host: postgres (desde los contenedores) o localhost (desde el computador).
- Puerto: 5432 dentro de Docker o 5433 desde el computador.
- Base de datos: servidor_estres.
- Usuario: admin.

Las credenciales incluidas son de desarrollo y deben cambiarse antes de utilizar el sistema en un entorno de producción.

## 7. Aplicación web y pruebas de estrés

El dashboard permite ejecutar cuatro pruebas:

### 7.1 HTTP Flood

Genera múltiples solicitudes HTTP hacia el endpoint de prueba de la aplicación y registra las solicitudes exitosas, fallidas y la tasa de solicitudes por segundo.

### 7.2 Query Flood

Ejecuta consultas repetidas sobre la tabla registros_prueba, utilizando operaciones de agrupación y agregación para observar el comportamiento de PostgreSQL.

### 7.3 Insert Flood

Realiza inserciones masivas de registros en la base de datos. Permite configurar conexiones, duración y tamaño del lote.

### 7.4 Lock Contention

Genera competencia por un bloqueo sobre un mismo registro de la tabla tabla_bloqueo, utilizando transacciones y bloqueos de fila.

### Parámetros de configuración

Desde el dashboard se pueden ajustar:

- Número de conexiones.
- Duración de la prueba.
- Tamaño del lote para las inserciones.

Los controles de la interfaz permiten configurar hasta 10 conexiones y 30 segundos de duración. El tamaño del lote de inserción se puede configurar desde la interfaz.

## 8. Monitoreo del sistema

Se utilizaron diferentes herramientas para observar el comportamiento del servidor:

```bash
htop
```

```bash
vmstat 1
```

```bash
iostat -xz 1
```

```bash
docker stats
```

También se consultaron las conexiones activas de PostgreSQL mediante pg_stat_activity.

El dashboard presenta información de carga del sistema, memoria utilizada, conexiones de PostgreSQL y memoria del proceso web.

## 9. Entrenamiento de inteligencia artificial

El proyecto incluye notebooks de JupyterLab:

- `jupyter/training_ai_model.ipynb`: notebook base.
- `jupyter/training_ai_model_original.ipynb`: copia del notebook original.
- `jupyter/training_ai_model_optimizado.ipynb`: versión ajustada para reducir el consumo de recursos.

La versión optimizada utiliza un conjunto de datos reducido, imágenes de 64 × 64 píxeles, lotes pequeños y una época de entrenamiento. También registra información de CPU y memoria mediante psutil.

El entrenamiento se ejecuta utilizando PyTorch con CPU, sin requerir una GPU.

## 10. Resultados de las pruebas

Las pruebas individuales se realizaron con dos conexiones y una duración de cinco segundos.

| Prueba | Resultado exitoso | Fallos |
|---|---:|---:|
| HTTP Flood | 91 solicitudes | 0 |
| Query Flood | 248 consultas | 0 |
| Insert Flood | 19.700 registros | 0 |
| Lock Contention | 23 operaciones | 0 |

### Prueba conjunta

Se ejecutaron simultáneamente los cuatro módulos durante 30 segundos, mientras JupyterLab se encontraba abierto y el notebook de inteligencia artificial se ejecutaba.

| Prueba | Resultado exitoso | Fallos |
|---|---:|---:|
| HTTP Flood | 900 | 2 |
| Query Flood | 953 | 0 |
| Insert Flood | 155.850 registros | 0 |
| Lock Contention | 123 | 0 |

Durante esta ejecución, el dashboard registró una carga promedio de un minuto de 0,53, un uso de memoria cercano al 45 % y 363,9 MB de memoria del proceso web.

La prueba conjunta realizada fue de 30 segundos. Por tanto, no representa el cumplimiento de una prueba continua de cinco minutos.

## 11. Optimización de recursos

Se ajustó el límite de CPU asignado al contenedor de JupyterLab a un núcleo para controlar su consumo de procesamiento.

También se limitaron los recursos de memoria y CPU de los servicios mediante Docker Compose.

Después de las pruebas se observó que el sistema recuperó niveles bajos de actividad: el uso de CPU permaneció mayoritariamente inactivo y la memoria disponible fue aproximadamente de 2 GB.

No se realizó una comparación cuantitativa controlada antes y después de la optimización; por ello, no se atribuye una mejora porcentual específica a este ajuste.

## 12. Evidencias

Las evidencias de monitoreo se encuentran organizadas en:

`evidencias/fase5/`

Incluyen:

- Estado inicial del servidor.
- Resultados de HTTP Flood.
- Resultados de Query Flood.
- Resultados de Insert Flood.
- Resultados de Lock Contention.
- Estado posterior a las pruebas individuales.
- Prueba combinada.
- Recuperación del servidor.

La evidencia de optimización se encuentra en:

`evidencias/fase6/optimizacion_jupyter.txt`

## 13. Estructura del proyecto

```text
mini-proyecto-so-servidor-bajo-estres/
├── app/
│   └── api/
├── components/
├── database/
├── evidencias/
│   ├── fase5/
│   └── fase6/
├── informes/
├── jupyter/
│   ├── training_ai_model.ipynb
│   ├── training_ai_model_original.ipynb
│   └── training_ai_model_optimizado.ipynb
├── lib/
├── monitoring/
├── scripts/
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

## 14. Detener los servicios

Para detener los servicios de este proyecto:

```bash
docker compose down
```

Para detenerlos y eliminar también los volúmenes de datos:

```bash
docker compose down -v
```

**Advertencia:** el segundo comando elimina los datos persistentes de PostgreSQL. No debe ejecutarse si se desea conservar la información almacenada.

## 15. Conclusiones

El proyecto permitió construir un entorno dockerizado con una aplicación web, una base de datos y un ambiente de entrenamiento de inteligencia artificial.

Las pruebas individuales y conjuntas permitieron observar el comportamiento de los servicios frente a diferentes cargas de trabajo. Las herramientas de monitoreo facilitaron la identificación del consumo de CPU, memoria y conexiones de PostgreSQL.

Finalmente, se ajustaron los recursos asignados a JupyterLab para controlar el consumo de CPU y se documentaron los resultados y evidencias obtenidos durante el desarrollo.
