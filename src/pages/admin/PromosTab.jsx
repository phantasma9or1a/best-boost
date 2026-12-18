import { useState } from 'react';
import { Percent, Plus, Tag, Trash2 } from 'lucide-react';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import useForm from '../../hooks/useForm';
import { useToast } from '../../hooks/useToast';
import { checkPromo } from '../../utils/pricing';
import { formatDay, todayISO } from '../../utils/format';
import { validatePromoForm } from '../../utils/validation';
import styles from './Admin.module.css';

const EMPTY = { code: '', discount: '', title: '', validUntil: '', description: '' };

export default function PromosTab({ promos, onAdd, onRemove }) {
  const { success, error } = useToast();
  const [target, setTarget] = useState(null);
  const today = todayISO();
  const codes = promos.map((p) => p.code);
  const form = useForm(EMPTY, (values) => validatePromoForm(values, codes, today));

  const handleSubmit = (e) => {
    e.preventDefault();
    form.setSubmitted(true);
    if (!form.isValid) {
      error('Проверьте поля формы');
      return;
    }
    const res = onAdd(form.values);
    if (!res.ok) {
      error(res.error);
      return;
    }
    success(`Акция ${res.promo.code} создана`);
    form.reset(EMPTY);
  };

  const now = new Date();

  return (
    <div className={styles.panel}>
      <Card padding="md">
        <h2 className={styles.formTitle}>Новая акция</h2>
        <form className={styles.promoForm} onSubmit={handleSubmit} noValidate>
          <Field
            id="promo-code"
            label="Промокод"
            icon={Tag}
            placeholder="SPRING25"
            maxLength={16}
            autoComplete="off"
            {...form.bind('code')}
            onChange={(e) => form.setValues((v) => ({ ...v, code: e.target.value.toUpperCase() }))}
          />
          <Field
            id="promo-discount"
            label="Скидка, %"
            type="number"
            icon={Percent}
            min="1"
            max="90"
            placeholder="15"
            {...form.bind('discount')}
          />
          <Field id="promo-title" label="Название" placeholder="Весенний рывок" {...form.bind('title')} />
          <Field
            id="promo-until"
            label="Действует до"
            type="date"
            min={today}
            {...form.bind('validUntil')}
          />
          <div className={styles.span2}>
            <Field
              id="promo-desc"
              label="Описание (необязательно)"
              placeholder="Скидка на любой заказ в течение весны"
              maxLength={140}
              {...form.bind('description')}
            />
          </div>
          <div className={styles.span2}>
            <Button type="submit" icon={Plus}>
              Создать акцию
            </Button>
          </div>
        </form>
      </Card>

      <p className={styles.found}>
        Всего акций: <b className="tabular">{promos.length}</b>
      </p>

      {promos.length === 0 ? (
        <EmptyState icon={Percent} title="Акций нет" text="Создайте первую акцию в форме выше." />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Код</th>
                <th scope="col">Скидка</th>
                <th scope="col">Название</th>
                <th scope="col">Период</th>
                <th scope="col">Статус</th>
                <th scope="col">
                  <span className="visually-hidden">Действия</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => {
                const check = checkPromo(p.code, promos, now);
                return (
                  <tr key={p.id}>
                    <td className={styles.codeText}>{p.code}</td>
                    <td className={`${styles.num} tabular`}>−{p.discount}%</td>
                    <td>
                      <div className={styles.personText}>
                        <span className={styles.name}>{p.title}</span>
                        <span className={styles.sub}>{p.description}</span>
                      </div>
                    </td>
                    <td className={`${styles.nowrap} ${styles.muted} tabular`}>
                      {formatDay(p.validFrom)} – {formatDay(p.validUntil)}
                    </td>
                    <td>
                      <Badge tone={check.valid ? 'success' : 'danger'}>
                        {check.valid ? 'Действует' : check.error}
                      </Badge>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => setTarget(p)}
                        aria-label={`Удалить акцию ${p.code}`}
                        title="Удалить акцию"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Удалить акцию?"
        text={
          target
            ? `Промокод ${target.code} перестанет работать в калькуляторе. Уже оформленные заказы не изменятся.`
            : ''
        }
        confirmLabel="Удалить"
        onConfirm={() => {
          onRemove(target.id);
          success(`Акция ${target.code} удалена`);
          setTarget(null);
        }}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}
