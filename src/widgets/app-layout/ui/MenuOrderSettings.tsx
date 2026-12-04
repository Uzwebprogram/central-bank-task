import { Button, Tooltip } from 'antd';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/entities/session';
import { useThemeStore } from '@/entities/theme';
import { hasAnyRole } from '@/shared/contracts';
import styles from './menu-order.module.css';
import { NAV_ITEMS, orderNavItems } from './nav-items';

/** Lets the user reorder the sidebar by dragging rows or with the arrow buttons. */
export function MenuOrderSettings() {
  const { t } = useTranslation();
  const { user } = useSession();
  const navOrder = useThemeStore((s) => s.navOrder);
  const setNavOrder = useThemeStore((s) => s.setNavOrder);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const all = orderNavItems(NAV_ITEMS, navOrder);
  const roles = user?.roles ?? [];
  const visible = all.filter((item) => !item.role || hasAnyRole(roles, [item.role]));

  // items this user can't see keep their place after the visible ones
  const save = (keys: string[]) => {
    const hidden = all.map((item) => item.key).filter((key) => !keys.includes(key));
    setNavOrder([...keys, ...hidden]);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= visible.length || from === to) return;
    const keys = visible.map((item) => item.key);
    const [moved] = keys.splice(from, 1);
    keys.splice(to, 0, moved!);
    save(keys);
  };

  const dropOn = (targetKey: string) => {
    if (dragging)
      move(
        visible.findIndex((i) => i.key === dragging),
        visible.findIndex((i) => i.key === targetKey),
      );
    setDragging(null);
    setOver(null);
  };

  return (
    <ol className={styles.list} aria-label={t('settings.menuOrder')}>
      {visible.map(({ key, icon: Icon }, index) => (
        <li
          key={key}
          className={`${styles.row} ${dragging === key ? styles.dragging : ''} ${over === key && dragging !== key ? styles.over : ''}`}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', key);
            setDragging(key);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(key);
          }}
          onDragLeave={() => setOver((current) => (current === key ? null : current))}
          onDrop={(event) => {
            event.preventDefault();
            dropOn(key);
          }}
          onDragEnd={() => {
            setDragging(null);
            setOver(null);
          }}
        >
          <GripVertical size={16} className={styles.grip} aria-hidden />
          <span className={styles.icon} aria-hidden>
            <Icon size={15} />
          </span>
          <span className={styles.name}>{t(`nav.${key}`)}</span>
          <Tooltip title={t('settings.moveUp')}>
            <Button
              type="text"
              size="small"
              icon={<ArrowUp size={15} />}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
              aria-label={`${t(`nav.${key}`)}: ${t('settings.moveUp')}`}
            />
          </Tooltip>
          <Tooltip title={t('settings.moveDown')}>
            <Button
              type="text"
              size="small"
              icon={<ArrowDown size={15} />}
              disabled={index === visible.length - 1}
              onClick={() => move(index, index + 1)}
              aria-label={`${t(`nav.${key}`)}: ${t('settings.moveDown')}`}
            />
          </Tooltip>
        </li>
      ))}
    </ol>
  );
}
