# Cambios realizados en SkillBridge Mobile

## Checkout y pagos
- Checkout móvil alineado con la versión web.
- Requerimientos del proyecto obligatorios.
- Métodos de pago simulados: tarjeta y PayPal.
- Campos de tarjeta con validación local; no se envían ni almacenan.
- Cálculo de comisión del 10% y total.
- Creación del contrato mediante `POST /api/contratos`, que es el flujo que registra el pago en el backend actual.
- Nueva pantalla **Mis pagos**, consumiendo `GET /api/pagos`.

## Avances de proyecto
- Nueva pantalla de bitácora para cliente y freelancer.
- Consumo de `GET /api/project-updates?projectId=...`.
- Nueva pantalla para que el freelancer publique avances.
- Envío multipart a `POST /api/project-updates`.
- Adjuntos de imágenes, máximo 5 y hasta 10 MB cada una.
- Visualización y apertura de archivos publicados.
- Acceso desde cada tarjeta del dashboard.

## Navegación
- Rutas agregadas: `Pagos`, `AgregarAvance` y `AvancesProyecto`.
- El cliente ve un acceso rápido a Pagos.
- Ambos roles pueden abrir la bitácora desde sus proyectos.

## Nota de ejecución
El ZIP no incluye `node_modules`. Después de descomprimir, ejecutar:

```bash
npm install
npx expo start -c
```

La URL del backend continúa configurándose en `src/config/api.ts`.
