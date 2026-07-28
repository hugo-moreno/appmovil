// Para emulador Android usa 10.0.2.2 (= localhost de tu PC)
// Para dispositivo físico, usa la IP local de tu PC (ej: 192.168.1.X:3001)
// Para ngrok: 'https://abc123.ngrok-free.app'
export const API_URL = 'http://10.0.2.2:3000'; // emulador Android

// La BD guarda solo el nombre del archivo del avatar (sin ruta), hay que anteponer la carpeta
export function avatarUrl(avatar?: string | null): string | null {
  if (!avatar) return null;
  if (avatar.startsWith('http')) return avatar;
  if (avatar.startsWith('/')) return `${API_URL}${avatar}`;
  return `${API_URL}/uploads/avatars/${avatar}`;
}

export const endpoints = {
  login: `${API_URL}/api/login`,
  registro: `${API_URL}/api/registro`,
  services: `${API_URL}/api/services`,
  servicio: (id: number | string) => `${API_URL}/api/services/${id}`,
  projects: `${API_URL}/api/projects`,
  proyecto: (id: number | string) => `${API_URL}/api/projects/${id}`,
  contratos: `${API_URL}/api/contratos`,
  pagos: `${API_URL}/api/pagos`,
  projectUpdates: `${API_URL}/api/project-updates`,
  projectUpdatesFor: (projectId: number | string) => `${API_URL}/api/project-updates?projectId=${projectId}`,
  projectUpdateFile: (path: string) => path.startsWith('http') ? path : `${API_URL}${path}`,
  conversations: `${API_URL}/api/conversations`,
  mensajes: (chatId: number | string) => `${API_URL}/api/conversations/${chatId}/messages`,
  usuario: (id: number | string) => `${API_URL}/api/usuario/${id}`,
  actualizarUsuario: (id: number | string) => `${API_URL}/api/usuario/${id}/actualizar`,
  avatarUsuario: (id: number | string) => `${API_URL}/api/usuario/${id}/avatar`,
  recuperarSolicitar: `${API_URL}/api/recuperar-contrasena/solicitar`,
  recuperarVerificar: `${API_URL}/api/recuperar-contrasena/verificar-codigo`,
  recuperarCambiar: `${API_URL}/api/recuperar-contrasena/cambiar-password`,

  // Admin
  adminStats: `${API_URL}/api/admin/stats`,
  adminUsuarios: `${API_URL}/api/admin/users`,
  adminUsuario: (id: number | string) => `${API_URL}/api/admin/users/${id}`,
  adminServicios: `${API_URL}/api/admin/services`,
  adminModerarServicio: (id: number | string) => `${API_URL}/api/admin/services/${id}/moderar`,
  adminResenas: `${API_URL}/api/admin/reviews`,
  adminResena: (id: number | string) => `${API_URL}/api/admin/reviews/${id}`,
  adminNotificar: `${API_URL}/api/admin/notifications`,

  // Notificaciones (del admin hacia el usuario)
  notificaciones: `${API_URL}/api/notifications`,
  notificacionLeida: (id: number | string) => `${API_URL}/api/notifications/${id}/leer`,

  // Reviews
  resenas: (serviceId?: number | string) => serviceId
    ? `${API_URL}/api/reviews?serviceId=${serviceId}`
    : `${API_URL}/api/reviews`,
  resenasRecientes: `${API_URL}/api/reviews?recientes=1`,

  // Wishlist
  wishlist: `${API_URL}/api/wishlist`,
  wishlistQuitar: (serviceId: number | string) => `${API_URL}/api/wishlist?serviceId=${serviceId}`,
};
