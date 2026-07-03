// Para emulador Android usa 10.0.2.2 (= localhost de tu PC)
// Para dispositivo físico, usa la IP local de tu PC (ej: 192.168.1.X:3001)
// Para ngrok: 'https://abc123.ngrok-free.app'
export const API_URL = 'http://10.0.2.2:3000'; // emulador Android

export const endpoints = {
  login: `${API_URL}/api/login`,
  registro: `${API_URL}/api/registro`,
  services: `${API_URL}/api/services`,
  projects: `${API_URL}/api/projects`,
  contratos: `${API_URL}/api/contratos`,
  conversations: `${API_URL}/api/conversations`,
  usuario: (id: number) => `${API_URL}/api/usuario/${id}`,
};
