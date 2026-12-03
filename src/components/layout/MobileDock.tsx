import { NavLink, useLocation } from 'react-router-dom';
import { Ball, Home, News, Shield, Users } from '../ui/Icon';
import styles from './MobileDock.module.css';

const items = [
  { to: '/', label: 'Acasă', icon: Home },
  { to: '/meciuri', label: 'Meciuri', icon: Ball },
  { to: '/lot', label: 'Lot', icon: Users },
  { to: '/stiri', label: 'Știri', icon: News },
  { to: '/club', label: 'Club', icon: Shield },
] as const;

/**
 * Bara de navigare fixă, jos, pe telefon: secțiunile principale sunt la un
 * deget distanță, fără să mai urci până la meniul din antet.
 */
export function MobileDock() {
  const { pathname } = useLocation();
  const index = items.findIndex((item) =>
    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
  );

  return (
    <nav className={styles.dock} aria-label="Navigare rapidă">
      <div
        className={styles.inner}
        style={{ '--i': Math.max(index, 0), '--on': index >= 0 ? 1 : 0 } as React.CSSProperties}
      >
        <span className={styles.indicator} aria-hidden />
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
          >
            <Icon size={21} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
