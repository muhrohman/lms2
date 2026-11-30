type UserRole = 'admin' | 'mentor' | 'participant';

interface SessionUser {
  email: string;
  id: string | number;
  name: string;
  role: UserRole;
}

const SESSION_KEYS = ['token', 'userRole', 'userName', 'userEmail', 'userId'] as const;

export function clearSession() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

export function getDashboardPath(role = localStorage.getItem('userRole')) {
  return role === 'admin' || role === 'mentor' ? '/admin' : '/';
}

export function getInitials(name: string | null, fallback: string) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return initials || fallback;
}

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem('token', token);
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('userName', user.name);
  localStorage.setItem('userEmail', user.email);
  localStorage.setItem('userId', String(user.id));
}
