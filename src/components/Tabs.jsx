import { useRef } from 'react';
import styles from './Tabs.module.css';

/**
 * tabs: [{ id, label, icon?, count? }]
 * Для каждой вкладки панель должна иметь id="panel-<id>" и role="tabpanel".
 * Управление с клавиатуры: ← → Home End.
 */
export default function Tabs({ tabs, active, onChange, label = 'Вкладки', fullWidth = false }) {
  const refs = useRef({});

  const handleKeyDown = (e, index) => {
    let next = null;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    const tab = tabs[next];
    onChange(tab.id);
    refs.current[tab.id]?.focus();
  };

  return (
    <div className={`${styles.list} ${fullWidth ? styles.full : ''}`} role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const isActive = tab.id === active;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            className={`${styles.tab} ${isActive ? styles.active : ''}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {Icon && <Icon size={16} aria-hidden="true" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && <span className={`${styles.count} tabular`}>{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
