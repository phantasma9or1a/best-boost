
import { Link } from 'react-router-dom';
import { Gamepad2, ShieldCheck } from 'lucide-react';
import Card from '../components/Card';
import OrderCard from '../components/OrderCard';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { initialUsers } from '../data/users';
import styles from './dashboard/Dashboard.module.css';
import BoosterDashboard from './dashboard/BoosterDashboard';
import ClientDashboard from './dashboard/ClientDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  const { orders } = useOrders();

  if (!user) {
    const demoClient = initialUsers.find((item) => item.role === 'client');
    const previewOrders = orders.filter((order) => order.userId === demoClient?.id).slice(0, 3);
    return (
      <section className={`container ${styles.page}`}>
        <div className={styles.header}>
          <h1>Личный кабинет</h1>
          <p>Демонстрационный просмотр клиентского кабинета Best Boost.</p>
        </div>
        <Card padding="lg">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <ShieldCheck color="var(--teal-bright)" />
            <div><strong>Режим просмотра</strong><p>Интерактивные действия отключены. Доступны просмотр и навигация.</p></div>
          </div>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Заказы клиента AlexGamer</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>Примеры заказов из демонстрационных данных.</p>
          <div style={{ display: 'grid', gap: 14 }}>
            {previewOrders.length ? previewOrders.map((order) => <OrderCard key={order.id} order={order} />) : <p>Демонстрационные заказы пока отсутствуют.</p>}
          </div>
          <Link to="/" style={{ display: 'inline-flex', marginTop: 22, color: 'var(--magenta-text)' }}><Gamepad2 size={17} style={{ marginRight: 8 }} /> Вернуться на главную</Link>
        </Card>
      </section>
    );
  }

  return user.role === 'booster' ? <BoosterDashboard /> : <ClientDashboard />;
}
