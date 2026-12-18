import { createContext, useCallback, useMemo } from 'react';
import usePersistentReducer from '../hooks/usePersistentReducer';
import { initialUsers } from '../data/users';
import { QUICK_LOGIN_EMAILS } from '../data/constants';
import { KEYS } from '../utils/storage';
import { uid } from '../utils/id';

export const AuthContext = createContext(null);

const getInitialState = () => ({ users: initialUsers, sessionUserId: null });
const isValidState = (s) => s && Array.isArray(s.users) && 'sessionUserId' in s;

export function authReducer(state, action) {
  switch (action.type) {
    case 'REGISTER':
      return { users: [...state.users, action.user], sessionUserId: action.user.id };
    case 'LOGIN':
      return { ...state, sessionUserId: action.userId };
    case 'LOGOUT':
      return { ...state, sessionUserId: null };
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.id ? { ...u, ...action.patch } : u)),
      };
    default:
      return state;
  }
}

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

export function AuthProvider({ children }) {
  const [state, dispatch] = usePersistentReducer(
    KEYS.auth,
    authReducer,
    getInitialState,
    isValidState,
  );
  const { users, sessionUserId } = state;

  // Заблокированный пользователь автоматически считается вышедшим
  const user = useMemo(() => {
    const found = users.find((u) => u.id === sessionUserId);
    return found && !found.blocked ? found : null;
  }, [users, sessionUserId]);

  const login = useCallback(
    (email, password) => {
      const found = users.find((u) => normalizeEmail(u.email) === normalizeEmail(email));
      if (!found || found.password !== password) {
        return { ok: false, error: 'Неверный email или пароль' };
      }
      if (found.blocked) {
        return { ok: false, error: 'Аккаунт заблокирован администратором' };
      }
      dispatch({ type: 'LOGIN', userId: found.id });
      return { ok: true, user: found };
    },
    [users, dispatch],
  );

  /** Вход в 1 клик под тестовой ролью: 'client' | 'booster' | 'admin' */
  const quickLogin = useCallback(
    (role) => {
      const email = QUICK_LOGIN_EMAILS[role];
      const found = users.find((u) => normalizeEmail(u.email) === email);
      if (!found) return { ok: false, error: 'Тестовый аккаунт не найден. Сбросьте демо-данные.' };
      if (found.blocked) return { ok: false, error: 'Аккаунт заблокирован администратором' };
      dispatch({ type: 'LOGIN', userId: found.id });
      return { ok: true, user: found };
    },
    [users, dispatch],
  );

  const register = useCallback(
    ({ name, email, password }) => {
      const cleanName = String(name || '').trim();
      const cleanEmail = normalizeEmail(email);
      if (!cleanName || !cleanEmail || !password) {
        return { ok: false, error: 'Заполните все поля' };
      }
      if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
        return { ok: false, error: 'Пользователь с таким email уже существует' };
      }
      const newUser = {
        id: uid('u'),
        name: cleanName,
        email: cleanEmail,
        password,
        role: 'client',
        blocked: false,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'REGISTER', user: newUser });
      return { ok: true, user: newUser };
    },
    [users, dispatch],
  );

  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), [dispatch]);

  /** Обновление профиля текущего пользователя: { name?, email?, password? } */
  const updateProfile = useCallback(
    (patch) => {
      if (!user) return { ok: false, error: 'Необходимо войти в аккаунт' };
      const next = {};
      if (patch.name !== undefined) next.name = String(patch.name).trim();
      if (patch.password) next.password = patch.password;
      if (patch.email !== undefined) {
        const cleanEmail = normalizeEmail(patch.email);
        if (users.some((u) => u.id !== user.id && normalizeEmail(u.email) === cleanEmail)) {
          return { ok: false, error: 'Этот email уже занят' };
        }
        next.email = cleanEmail;
      }
      dispatch({ type: 'UPDATE_USER', id: user.id, patch: next });
      return { ok: true };
    },
    [user, users, dispatch],
  );

  /** Админ: смена роли. Свою роль менять нельзя, чтобы не потерять доступ. */
  const setUserRole = useCallback(
    (id, role) => {
      if (user && id === user.id) {
        return { ok: false, error: 'Нельзя изменить собственную роль' };
      }
      dispatch({ type: 'UPDATE_USER', id, patch: { role } });
      return { ok: true };
    },
    [user, dispatch],
  );

  /** Админ: блокировка / разблокировка. Себя заблокировать нельзя. */
  const toggleBlock = useCallback(
    (id) => {
      if (user && id === user.id) {
        return { ok: false, error: 'Нельзя заблокировать самого себя' };
      }
      const target = users.find((u) => u.id === id);
      if (!target) return { ok: false, error: 'Пользователь не найден' };
      dispatch({ type: 'UPDATE_USER', id, patch: { blocked: !target.blocked } });
      return { ok: true, blocked: !target.blocked };
    },
    [user, users, dispatch],
  );

  const value = useMemo(
    () => ({
      user,
      users,
      isAuthenticated: Boolean(user),
      login,
      quickLogin,
      register,
      logout,
      updateProfile,
      setUserRole,
      toggleBlock,
    }),
    [user, users, login, quickLogin, register, logout, updateProfile, setUserRole, toggleBlock],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
