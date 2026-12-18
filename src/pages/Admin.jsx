import { useState } from 'react';
import { ClipboardList, MessageSquareText, Percent, Users } from 'lucide-react';
import Tabs from '../components/Tabs';
import OrdersTab from './admin/OrdersTab';
import PromosTab from './admin/PromosTab';
import ReviewsTab from './admin/ReviewsTab';
import UsersTab from './admin/UsersTab';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import usePromos from '../hooks/usePromos';
import useReviews from '../hooks/useReviews';
import styles from './admin/Admin.module.css';

export default function Admin() {
  const { users } = useAuth();
  const { orders } = useOrders();
  const { reviews, removeReview } = useReviews();
  const { promos, addPromo, removePromo } = usePromos();
  const [tab, setTab] = useState('users');

  const tabs = [
    { id: 'users', label: 'Пользователи', icon: Users, count: users.length },
    { id: 'orders', label: 'Заказы', icon: ClipboardList, count: orders.length },
    { id: 'reviews', label: 'Отзывы', icon: MessageSquareText, count: reviews.length },
    { id: 'promos', label: 'Акции', icon: Percent, count: promos.length },
  ];

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1>Админ-панель</h1>
        <p>Управление пользователями, заказами, отзывами и акциями.</p>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Разделы админ-панели" />

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'users' && <UsersTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'reviews' && <ReviewsTab reviews={reviews} onRemove={removeReview} />}
        {tab === 'promos' && <PromosTab promos={promos} onAdd={addPromo} onRemove={removePromo} />}
      </div>
    </div>
  );
}
