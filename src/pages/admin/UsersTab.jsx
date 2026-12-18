import { useMemo, useState } from 'react';
import { Ban, Search, ShieldCheck, UserCheck } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_LABELS } from '../../data/constants';
import { formatDate } from '../../utils/format';
import styles from './Admin.module.css';

export default function UsersTab() {
  const { user: me, users, setUserRole, toggleBlock } = useAuth();
  const { success, error } = useToast();
  const [query, setQuery] = useState('');
  const [blockTarget, setBlockTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, query]);

  const handleRole = (u, role) => {
    const res = setUserRole(u.id, role);
    if (res.ok) success(`${u.name}: теперь «${ROLE_LABELS[role]}»`);
    else error(res.error);
  };

  const runToggle = (u) => {
    const res = toggleBlock(u.id);
    if (res.ok) success(res.blocked ? `${u.name} заблокирован` : `${u.name} разблокирован`);
    else error(res.error);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <Field
          id="users-search"
          label="Поиск"
          icon={Search}
          placeholder="Имя или email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className={styles.found} aria-live="polite">
        Найдено: <b className="tabular">{filtered.length}</b>
      </p>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} title="Никого не нашли" text="Измените запрос поиска." />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Пользователь</th>
                <th scope="col">Роль</th>
                <th scope="col">Статус</th>
                <th scope="col">Регистрация</th>
                <th scope="col">Действия</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isMe = me && u.id === me.id;
                return (
                  <tr key={u.id} className={`${isMe ? styles.me : ''} ${u.blocked ? styles.rowBlocked : ''}`}>
                    <td>
                      <div className={styles.person}>
                        <span className={styles.avatar} aria-hidden="true">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className={styles.personText}>
                          <span className={styles.name}>
                            {u.name} {isMe && <Badge tone="teal">Это вы</Badge>}
                          </span>
                          <span className={styles.sub}>{u.email}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <select
                        className={styles.mini}
                        value={u.role}
                        disabled={isMe}
                        title={isMe ? 'Свою роль менять нельзя' : undefined}
                        aria-label={`Роль пользователя ${u.name}`}
                        onChange={(e) => handleRole(u, e.target.value)}
                      >
                        {Object.entries(ROLE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {u.blocked ? (
                        <Badge tone="danger" icon={Ban}>
                          Заблокирован
                        </Badge>
                      ) : (
                        <Badge tone="success" icon={ShieldCheck}>
                          Активен
                        </Badge>
                      )}
                    </td>
                    <td className={`${styles.nowrap} ${styles.muted} tabular`}>{formatDate(u.createdAt)}</td>
                    <td>
                      <Button
                        size="sm"
                        variant={u.blocked ? 'secondary' : 'danger'}
                        icon={u.blocked ? UserCheck : Ban}
                        disabled={isMe}
                        title={isMe ? 'Себя заблокировать нельзя' : undefined}
                        onClick={() => (u.blocked ? runToggle(u) : setBlockTarget(u))}
                      >
                        {u.blocked ? 'Разблокировать' : 'Заблокировать'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        title="Заблокировать пользователя?"
        text={
          blockTarget
            ? `${blockTarget.name} (${blockTarget.email}) потеряет доступ к аккаунту. Разблокировать можно в любой момент.`
            : ''
        }
        confirmLabel="Заблокировать"
        onConfirm={() => {
          runToggle(blockTarget);
          setBlockTarget(null);
        }}
        onClose={() => setBlockTarget(null)}
      />
    </div>
  );
}
