import { useCallback, useMemo, useState } from 'react';
import { Navigate } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { isSoldOutAt } from '../../domain/locations';
import {
  HIGH_PROTEIN_G,
  MENU_SORTS,
  menuSections,
  proteinWithScoop,
  SORT_LABEL,
  visibleMenu,
} from '../../domain/menu';
import type { CartLine, LocationId, MenuItem } from '../../domain/types';
import { formatMoney } from '../../lib/format';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useCart } from '../../stores/cart';
import { useMenuPrefs } from '../../stores/menuPrefs';
import { useProfile } from '../../stores/profile';
import { announce } from '../../ui/announce';
import { ChoiceChips } from '../../ui/ChoiceChips';
import { ErrorState } from '../../ui/ErrorState';
import { Notice } from '../../ui/Notice';
import { Skeleton } from '../../ui/Skeleton';
import { Switch } from '../../ui/Switch';
import { Cart } from './Cart';
import { ClientHeader } from './ClientHeader';
import { ForYou } from './ForYou';
import { MenuRow } from './MenuRow';
import { ProductSheet } from './ProductSheet';
import { useClientData } from './useClientData';
import styles from './MenuScreen.module.css';

/** The menu depends on the branch: without one, ask first. */
export function MenuScreen() {
  const locationId = useProfile((state) => state.locationId);
  if (!locationId) return <Navigate to="/sucursal?next=/menu" replace />;
  return <Menu locationId={locationId} />;
}

function Menu({ locationId }: { locationId: LocationId }) {
  const { menu, menuById, extrasById, location } = useClientData(locationId);
  const wide = useMediaQuery('(min-width: 900px)');
  useDocumentTitle(location ? `Menú de ${location.name} · Grano` : 'Menú · Grano');
  const { sort, onlyHighProtein, setSort, setOnlyHighProtein } = useMenuPrefs();
  const addToCart = useCart((state) => state.add);
  const today = useProfile((state) => state.today);
  const [openItem, setOpenItem] = useState<MenuItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const items = useMemo(
    () =>
      menu.data ? visibleMenu(menu.data, extrasById, { locationId, sort, onlyHighProtein }) : [],
    [menu.data, extrasById, locationId, sort, onlyHighProtein],
  );
  const sections = useMemo(() => menuSections(items), [items]);

  const add = useCallback(
    (line: CartLine, name: string) => {
      addToCart(line);
      const count = useCart.getState().lines.reduce((n, l) => n + l.qty, 0);
      announce(`${line.qty > 1 ? `${line.qty} ` : ''}${name} en tu pedido · ${count} en total`);
    },
    [addToCart],
  );

  const quickAdd = useCallback(
    (item: MenuItem) => add({ menuId: item.id, qty: 1, extras: [], notes: '' }, item.name),
    [add],
  );

  const open = useCallback((item: MenuItem) => {
    setOpenItem(item);
    setSheetOpen(true);
  }, []);

  // The sheet reads the live item, so "Se acabó" shows up even while it is open.
  const liveItem = openItem ? (menu.data?.find((m) => m.id === openItem.id) ?? openItem) : null;

  const row = (item: MenuItem) => (
    <MenuRow
      key={item.id}
      item={item}
      soldOut={isSoldOutAt(item, locationId)}
      scoopProtein={proteinWithScoop(item, extrasById)}
      onOpen={open}
      onQuickAdd={quickAdd}
    />
  );

  return (
    <div className={styles.page}>
      <ClientHeader locationName={location?.name} />
      <div className={styles.layout}>
        <main className={styles.main} aria-busy={menu.isPending}>
          <h1 className={styles.title}>
            Menú
            {location && <span className={styles.titleLocation}> de {location.name}</span>}
          </h1>

          {today && menu.data && (
            <ForYou
              today={today}
              locationId={locationId}
              menu={menu.data}
              menuById={menuById}
              extrasById={extrasById}
              onAdd={add}
            />
          )}

          <div className={styles.controls}>
            <ChoiceChips
              legend="Ordenar por"
              hideLegend
              options={MENU_SORTS}
              labels={SORT_LABEL}
              value={sort}
              onChange={setSort}
            />
            <div className={styles.filter}>
              <label htmlFor="only-high-protein" className={styles.filterLabel}>
                Solo {HIGH_PROTEIN_G} g o más
                <span className={styles.filterHint}>de proteína, con o sin scoop</span>
              </label>
              <Switch
                id="only-high-protein"
                checked={onlyHighProtein}
                onCheckedChange={setOnlyHighProtein}
              />
            </div>
          </div>

          {menu.isPending ? (
            <MenuSkeleton />
          ) : !menu.data ? (
            <ErrorState
              title="No pudimos cargar el menú"
              detail="Revisa tu conexión."
              onRetry={() => void menu.refetch()}
              retrying={menu.isFetching}
            />
          ) : (
            <>
              {menu.isError && (
                <Notice tone="offline" alert>
                  <p>
                    <strong>Sin conexión.</strong> El menú puede no estar al día; reintentamos
                    solos.
                  </p>
                </Notice>
              )}

              {items.length === 0 && (
                <div className={styles.empty}>
                  <p className={styles.emptyTitle}>Nada llega a {HIGH_PROTEIN_G} g aquí</p>
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() => setOnlyHighProtein(false)}
                  >
                    Ver todo el menú
                  </button>
                </div>
              )}

              {sort === 'categoria' ? (
                <>
                  {sections.length > 1 && <CategoryNav labels={sections.map((s) => s.label)} />}
                  {sections.map((section, index) => (
                    <section
                      key={section.category}
                      className={styles.section}
                      aria-labelledby={`section-${index}`}
                    >
                      <h2 id={`section-${index}`} className={styles.sectionTitle} tabIndex={-1}>
                        {section.label}
                        <span className={styles.sectionMeta}>
                          {section.items.length} ·{' '}
                          {section.minPrice === section.maxPrice
                            ? formatMoney(section.minPrice)
                            : `${formatMoney(section.minPrice)}–${formatMoney(section.maxPrice)}`}
                        </span>
                      </h2>
                      <ul className={styles.list}>{section.items.map(row)}</ul>
                    </section>
                  ))}
                </>
              ) : (
                <ul className={styles.list} aria-label={`Menú ordenado por ${SORT_LABEL[sort]}`}>
                  {items.map(row)}
                </ul>
              )}
              <p className={styles.legend}>Valores aproximados por porción.</p>
            </>
          )}
        </main>
        <Cart
          wide={wide}
          locationId={locationId}
          locationName={location?.name ?? 'tu sucursal'}
          menu={menu.data}
          menuById={menuById}
          extrasById={extrasById}
        />
      </div>

      {liveItem && (
        <ProductSheet
          key={liveItem.id}
          item={liveItem}
          soldOut={isSoldOutAt(liveItem, locationId)}
          extrasById={extrasById}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          onAdd={(line) => {
            add(line, liveItem.name);
            setSheetOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Sticky chips that jump to each section (and move focus there, for keyboards). */
function CategoryNav({ labels }: { labels: string[] }) {
  const jump = (index: number) => {
    const heading = document.getElementById(`section-${index}`);
    heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  };
  return (
    <nav className={styles.categories} aria-label="Categorías">
      <ul className={styles.categoryList}>
        {labels.map((label, index) => (
          <li key={label}>
            <button type="button" className={styles.category} onClick={() => jump(index)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MenuSkeleton() {
  return (
    <div className={styles.skeleton}>
      <p className="visually-hidden">Cargando el menú…</p>
      <Skeleton height="var(--text-24)" width="35%" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className={styles.skeletonRow}>
          <div className={styles.skeletonText}>
            <Skeleton height="var(--text-16)" width="70%" />
            <Skeleton height="var(--text-12)" width="85%" />
          </div>
          <Skeleton height="var(--target-min)" width="var(--target-min)" radius="md" />
        </div>
      ))}
    </div>
  );
}
