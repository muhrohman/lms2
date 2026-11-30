let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

if (typeof window !== 'undefined') {
  const hostname = window.location.hostname;
  // Deteksi DevTunnels
  if (hostname.includes('.devtunnels.ms')) {
    const newHostname = hostname.replace(/-\d+\./, '-3000.');
    API_BASE_URL = `https://${newHostname}`;
  } 
  // Deteksi akses via Local IP / Hostname lain selain localhost
  else if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    // Gunakan IP/domain yang sama tapi dengan port 3000
    API_BASE_URL = `${window.location.protocol}//${hostname}:3000`;
  }
}

export { API_BASE_URL };

const tunnelHeaders = {
  'Bypass-Tunnel-Reminder': 'true',
  'ngrok-skip-browser-warning': 'true',
};

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const token = localStorage.getItem('token');

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...tunnelHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}
