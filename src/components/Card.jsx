import styles from './Card.module.css';

/** Стеклянная карточка. padding: none | sm | md | lg. hover — подъём и градиентная обводка. */
export default function Card({
  as: Tag = 'div',
  hover = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}) {
  const classes = [styles.card, styles[`p_${padding}`], hover ? styles.hover : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
