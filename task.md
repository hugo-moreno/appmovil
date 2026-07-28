# Panel de Admin mejorado + sistema de notificaciones

## Completado
- [x] DB: tabla admin_notifications (Railway hecha, SQL para local dado)
- [x] Backend: POST /api/admin/notifications (admin envía), GET /api/notifications (usuario recibe),
      PUT /api/notifications/[id]/leer
- [x] Mobile: AdminDashboardScreen rediseñado — header blanco profesional, stats con iconos de color,
      accesos rápidos, tab de servicios ahora con 3 acciones por tarjeta: Notificar / Ocultar-Mostrar / Eliminar
- [x] Mobile: NotificarFreelancerScreen (admin escribe mensaje + plantillas rápidas, envía a un freelancer
      sobre un servicio específico)
- [x] Mobile: NotificacionesScreen (freelancer/cliente ve sus notificaciones del admin, marca como leídas)
- [x] Mobile: campanita con badge de no leídas en el header de Dashboard

## Pendiente
- [ ] Empaquetar backend (3 endpoints nuevos: admin/notifications, notifications, notifications/[id]/leer)
- [ ] Empaquetar mobile completo
- [ ] Entregar con instrucciones + SQL de la tabla nueva
