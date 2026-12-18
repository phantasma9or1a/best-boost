import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AtSign, Lock, User, UserPlus, LogIn, ShieldCheck, Wrench, Activity, ClipboardList } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Field from '../components/Field';
import Tabs from '../components/Tabs';
import useForm from '../hooks/useForm';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { validateLoginForm, validateRegisterForm } from '../utils/validation';
import { getPostLoginTarget } from '../utils/access';
import { wait } from '../utils/delay';
import { TEST_PASSWORD } from '../data/constants';
import styles from './Login.module.css';

const TABS = [
  { id: 'login', label: 'Вход', icon: LogIn },
  { id: 'register', label: 'Регистрация', icon: UserPlus },
];

const QUICK_ROLES = [
  { role: 'client', label: 'Клиент', name: 'AlexGamer', icon: User, variant: 'secondary' },
  { role: 'booster', label: 'Бустер', name: 'ProBooster_Pro', icon: Wrench, variant: 'secondary' },
  { role: 'admin', label: 'Админ', name: 'AdminMaster', icon: ShieldCheck, variant: 'secondary' },
];


function LoginForm() {
  const { login } = useAuth();
  const { success, error } = useToast();
  const form = useForm({ email: '', password: '' }, validateLoginForm);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    form.setSubmitted(true);
    setFormError('');
    if (!form.isValid) return;

    setLoading(true);
    await wait(450);
    setLoading(false);
    const res = login(form.values.email, form.values.password);
    if (!res.ok) {
      setFormError(res.error);
      error(res.error);
      return;
    }
    success(`С возвращением, ${res.user.name}!`);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field
        id="login-email"
        label="Email"
        type="email"
        icon={AtSign}
        placeholder="name@mail.ru"
        autoComplete="email"
        {...form.bind('email')}
      />
      <Field
        id="login-password"
        label="Пароль"
        type="password"
        icon={Lock}
        placeholder="Минимум 8 символов"
        autoComplete="current-password"
        {...form.bind('password')}
      />
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" fullWidth loading={loading} icon={LogIn}>
        Войти
      </Button>
    </form>
  );
}

function RegisterForm() {
  const { register } = useAuth();
  const { success, error } = useToast();
  const form = useForm({ name: '', email: '', password: '', confirm: '' }, validateRegisterForm);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    form.setSubmitted(true);
    setFormError('');
    if (!form.isValid) return;

    setLoading(true);
    await wait(450);
    setLoading(false);
    const res = register(form.values);
    if (!res.ok) {
      setFormError(res.error);
      error(res.error);
      return;
    }
    success(`Аккаунт создан. Добро пожаловать, ${res.user.name}!`);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field
        id="reg-name"
        label="Имя в сервисе"
        icon={User}
        placeholder="Например, AlexGamer"
        autoComplete="nickname"
        {...form.bind('name')}
      />
      <Field
        id="reg-email"
        label="Email"
        type="email"
        icon={AtSign}
        placeholder="name@mail.ru"
        autoComplete="email"
        {...form.bind('email')}
      />
      <Field
        id="reg-password"
        label="Пароль"
        type="password"
        icon={Lock}
        placeholder="Минимум 8 символов"
        autoComplete="new-password"
        {...form.bind('password')}
      />
      <Field
        id="reg-confirm"
        label="Повторите пароль"
        type="password"
        icon={Lock}
        placeholder="Ещё раз тот же пароль"
        autoComplete="new-password"
        {...form.bind('confirm')}
      />
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" fullWidth loading={loading} icon={UserPlus}>
        Создать аккаунт
      </Button>
    </form>
  );
}

export default function Login() {
  const { user, quickLogin } = useAuth();
  const { success, error } = useToast();
  const location = useLocation();
  const [tab, setTab] = useState('login');

  // Уже вошли — отправляем туда, откуда пришли, или в кабинет
  if (user) {
    return <Navigate to={getPostLoginTarget(user, location.state?.from)} replace />;
  }

  const handleQuick = (role) => {
    const res = quickLogin(role);
    if (!res.ok) {
      error(res.error);
      return;
    }
    success(`Вы вошли как ${res.user.name}`);
  };

  return (
    <section className={`container ${styles.wrap}`}>
      <div className={styles.aside}>
        <h1 className={styles.title}>
          Ваш рейтинг под <span className="accent">полным контролем</span>
        </h1>
        <p className={styles.lead}>
          Войдите, чтобы оформить заказ, следить за прогрессом бустера и оставлять отзывы.
        </p>
        <ul className={styles.perks}>
          <li>
            <Activity size={18} aria-hidden="true" />
            Процент выполнения и этапы заказа обновляются в реальном времени
          </li>
          <li>
            <ClipboardList size={18} aria-hidden="true" />
            История заказов, отзывы и профиль в одном кабинете
          </li>
          <li>
            <ShieldCheck size={18} aria-hidden="true" />
            Вход бустера через VPN, чтобы аккаунт оставался в безопасности
          </li>
        </ul>
      </div>

      <Card padding="lg" className={styles.panel}>
        <Tabs tabs={TABS} active={tab} onChange={setTab} label="Вход или регистрация" fullWidth />

        <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className={styles.body}>
          {tab === 'login' ? <LoginForm /> : <RegisterForm />}
        </div>

        <div className={styles.divider}>
          <span>Тестовые роли: вход в 1 клик</span>
        </div>

        <div className={styles.quick}>
          {QUICK_ROLES.map(({ role, label, name, icon, variant }) => (
            <Button
              key={role}
              variant={variant}
              size="sm"
              icon={icon}
              fullWidth
              onClick={() => handleQuick(role)}
              title={name}
            >
              {label}
            </Button>
          ))}
        </div>
        <p className={styles.note}>
          Пароль всех тестовых аккаунтов: <span className="tabular">{TEST_PASSWORD}</span>
        </p>
      </Card>
    </section>
  );
}
