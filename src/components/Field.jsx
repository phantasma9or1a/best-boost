import { useState } from 'react';
import { ChevronDown, Eye, EyeOff } from 'lucide-react';
import styles from './Field.module.css';

/**
 * Поле формы. as: 'input' (по умолчанию) | 'select' | 'textarea'.
 * Для select опции передаются как children. type="password" получает кнопку показа.
 */
export default function Field({
  id,
  label,
  as = 'input',
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  hint,
  icon: Icon,
  children,
  ...rest
}) {
  const [visible, setVisible] = useState(false);
  const Control = as;
  const isPassword = as === 'input' && type === 'password';
  const controlProps = as === 'input' ? { type: isPassword && visible ? 'text' : type } : {};
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const controlClass = [
    styles.control,
    error ? styles.invalid : '',
    as === 'textarea' ? styles.multiline : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={controlClass}>
        {Icon && <Icon className={styles.icon} size={18} aria-hidden="true" />}
        <Control
          id={id}
          className={`${styles.input} ${as === 'select' ? styles.select : ''}`}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...controlProps}
          {...rest}
        >
          {children}
        </Control>
        {as === 'select' && <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />}
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
