/** Какие роли допущены на защищённые страницы. */
export const ROUTE_ROLES = {
  '/order': ['client'],
  '/dashboard': ['client', 'booster'],
  '/admin': ['admin'],
};

export const getDefaultPath = (role) => (role === 'admin' ? '/admin' : '/dashboard');

export function canAccess(role, pathname) {
  const roles = ROUTE_ROLES[pathname];
  return !roles || roles.includes(role);
}

/** Куда отправить пользователя после входа: туда, откуда пришёл, если роль позволяет. */
export function getPostLoginTarget(user, from) {
  if (from && from.pathname && from.pathname !== '/login' && canAccess(user.role, from.pathname)) {
    return `${from.pathname}${from.search || ''}`;
  }
  return getDefaultPath(user.role);
}
