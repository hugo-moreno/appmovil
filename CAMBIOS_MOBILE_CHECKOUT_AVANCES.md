# Cambios realizados en SkillBridge Mobile

## Checkout y pagos
- Se completó `ContratarScreen` como checkout equivalente al flujo web.
- Cálculo visible de precio, comisión de plataforma del 10% y total.
- Formulario demostrativo de tarjeta y opción PayPal.
- Validaciones de requerimientos y datos de pago.
- El contrato se crea mediante `POST /api/contratos`, igual que la web; ese endpoint registra el pago.
- Se conserva `GET /api/pagos` para consultar el historial, mediante la pantalla `PagosScreen`.

## Avances de proyecto
- Nueva pantalla `AgregarAvanceScreen` para freelancers.
- Publicación mediante `multipart/form-data` a `POST /api/project-updates`.
- Hasta cinco imágenes, con validación de 10 MB por archivo.
- Nueva pantalla `AvancesProyectoScreen` para cliente y freelancer.
- Timeline consultado mediante `GET /api/project-updates?projectId=...`.
- Visualización y apertura de evidencias.
- Accesos desde cada tarjeta de proyecto en el dashboard.

## Navegación y configuración
- Rutas nuevas registradas en `App.tsx`.
- Endpoints de avances añadidos a `src/config/api.ts`.
- Se mantuvieron los flujos existentes de estado, reseñas, mensajes y navegación.

## Validación
- Se revisó la estructura y sintaxis de los archivos modificados.
- La instalación completa de dependencias no terminó dentro del entorno de trabajo, por lo que el chequeo integral de Expo debe ejecutarse localmente con `npm install` y `npx expo start`.
