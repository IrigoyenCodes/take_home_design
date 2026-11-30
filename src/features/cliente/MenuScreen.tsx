import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { isSoldOutAt } from '../../domain/locations';
import {
  activeMenuOptions,
  HIGH_PROTEIN_G,
  menuSections,
  rowNutrition,
  SORT_LABEL,
  SORT_SUMMARY,
  visibleMenu,
} from '../../domain/menu';
import type { MenuSort } from '../../domain/menu';
import type { CartLine, LocationId, MenuItem } from '../../domain/types';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useCart } from '../../stores/cart';
import { useMenuPrefs } from '../../stores/menuPrefs';
import { useProfile } from '../../stores/profile';
import { announce } from '../../ui/announce';
import { ErrorState } from '../../ui/ErrorState';
import { Notice } from '../../ui/Notice';
import { Skeleton } from '../../ui/Skeleton';
import { Cart } from './Cart';
import { ClientHeader } from './ClientHeader';
import { ForYou } from './ForYou';
import { MenuOptions } from './MenuOptions';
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
  const activeOptions = activeMenuOptions({ sort, onlyHighProtein });

  // The list changes under the menu: say what happened and how many are left.
  const announceView = (next: { sort: MenuSort; onlyHighProtein: boolean }) => {
    if (!menu.data) return;
    const count = visibleMenu(menu.data, extrasById, { locationId, ...next }).length;
    announce(`${SORT_SUMMARY[next.sort]} · ${count} ${count === 1 ? 'producto' : 'productos'}`);
  };
  const changeSort = (next: MenuSort) => {
    setSort(next);
    announceView({ sort: next, onlyHighProtein });
  };
  const changeOnlyHighProtein = (next: boolean) => {
    setOnlyHighProtein(next);
    announceView({ sort, onlyHighProtein: next });
  };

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

  const row = (item: MenuItem) => {
    const figures = rowNutrition(item, extrasById, onlyHighProtein);
    return (
      <MenuRow
        key={item.id}
        item={item}
        soldOut={isSoldOutAt(item, locationId)}
        protein={figures.protein}
        sugar={sort === 'azucar' ? figures.sugar : null}
        withScoop={figures.withScoop}
        high={figures.high}
        onOpen={open}
        onQuickAdd={quickAdd}
      />
    );
  };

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

          <div className={styles.bar}>
            {sort !== 'categoria' ? (
              <p className={styles.barSummary}>{SORT_SUMMARY[sort]}</p>
            ) : sections.length > 1 ? (
              <CategoryNav labels={sections.map((section) => section.label)} />
            ) : (
              <span className={styles.barSummary} />
            )}
            <MenuOptions
              sort={sort}
              onlyHighProtein={onlyHighProtein}
              active={activeOptions}
              onSortChange={changeSort}
              onOnlyHighProteinChange={changeOnlyHighProtein}
            />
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
                    onClick={() => changeOnlyHighProtein(false)}
                  >
                    Ver todo el menú
                  </button>
                </div>
              )}

              {sort === 'categoria' ? (
                sections.map((section, index) => (
                  <section
                    key={section.category}
                    className={styles.section}
                    aria-labelledby={`section-${index}`}
                  >
                    <h2 id={`section-${index}`} className={styles.sectionTitle} tabIndex={-1}>
                      {section.label}
                    </h2>
                    <ul className={styles.list}>{section.items.map(row)}</ul>
                  </section>
                ))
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

/**
 * Category chips inside the sticky bar. They jump to each section (moving focus there, for
 * keyboards) and follow the scroll: the section you are reading is the dark chip.
 */
function CategoryNav({ labels }: { labels: string[] }) {
  const [current, setCurrent] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  // After a tap on a chip, that chip stays current until the person scrolls on their own (the
  // last sections may not reach the top of the screen).
  const pinned = useRef(false);
  const count = labels.length;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinned.current) return;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let index = 0;
      for (let i = 0; i < count; i += 1) {
        const heading = document.getElementById(`section-${i}`);
        if (!heading) continue;
        // The same line a jump lands the heading on (its scroll-margin, under the sticky bar).
        const line = parseFloat(getComputedStyle(heading).scrollMarginTop) + 1;
        if (heading.getBoundingClientRect().top <= line) index = i;
      }
      setCurrent(atBottom && window.scrollY > 0 ? count - 1 : index);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const unpin = () => {
      pinned.current = false;
    };
    const input = ['wheel', 'touchstart', 'keydown'] as const;
    window.addEventListener('scroll', onScroll, { passive: true });
    input.forEach((type) => window.addEventListener(type, unpin, { passive: true }));
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      input.forEach((type) => window.removeEventListener(type, unpin));
      cancelAnimationFrame(frame);
    };
  }, [count]);

  // Keep the current chip in view inside the horizontal scroller.
  useEffect(() => {
    const scroller = list.current;
    const chip = scroller?.children[current];
    if (!scroller || !(chip instanceof HTMLElement)) return;
    const left = chip.offsetLeft - scroller.offsetLeft;
    const visible =
      left >= scroller.scrollLeft &&
      left + chip.offsetWidth <= scroller.scrollLeft + scroller.clientWidth;
    if (!visible) scroller.scrollTo({ left: left - scroller.clientWidth / 3 });
  }, [current]);

  const jump = (index: number) => {
    const heading = document.getElementById(`section-${index}`);
    pinned.current = true;
    setCurrent(index);
    heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  };
  return (
    <nav className={styles.categories} aria-label="Categorías">
      <ul ref={list} className={styles.categoryList}>
        {labels.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              className={styles.category}
              aria-current={index === current || undefined}
              onClick={() => jump(index)}
            >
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
          <Skeleton height="var(--size-thumb)" width="var(--size-thumb)" radius="md" />
          <div className={styles.skeletonText}>
            <Skeleton height="var(--text-16)" width="70%" />
            <Skeleton height="var(--text-14)" width="45%" />
          </div>
          <Skeleton height="var(--target-min)" width="var(--target-min)" radius="md" />
        </div>
      ))}
    </div>
  );
}
