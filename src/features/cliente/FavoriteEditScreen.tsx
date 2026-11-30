import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { addLine, removeLine, resolveCart, setLineExtras, setLineQty } from '../../domain/cart';
import type { Favorite } from '../../domain/favorites';
import { isSoldOutAt, menuAt } from '../../domain/locations';
import { proteinWithScoop, rowNutrition } from '../../domain/menu';
import type { CartLine, LocationId, MenuItem } from '../../domain/types';
import { formatGrams, formatMoney } from '../../lib/format';
import { useProfile } from '../../stores/profile';
import { announce } from '../../ui/announce';
import { Button, ButtonLink } from '../../ui/Button';
import { TextField } from '../../ui/Field';
import { IconPlus, IconSoldOut, IconTrash } from '../../ui/icons';
import { Sheet } from '../../ui/Sheet';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import { toast } from '../../ui/toast';
import { NameField } from './CartView';
import { ClientHeader } from './ClientHeader';
import { MenuRow } from './MenuRow';
import { useCheckout } from './useCheckout';
import { useClientData } from './useClientData';
import styles from './FavoriteEditScreen.module.css';

export function FavoriteEditScreen() {
  const { id = '' } = useParams();
  const favorite = useProfile((state) => state.favorites.find((f) => f.id === id));
  const locationId = useProfile((state) => state.locationId);

  if (!favorite) {
    return (
      <div className={styles.page}>
        <ClientHeader back={{ to: '/', label: 'Inicio' }} />
        <main className={styles.main}>
          <h1 className={styles.title}>Ese favorito ya no existe</h1>
          <ButtonLink to="/" variant="primary" size="lg">
            Ir al inicio
          </ButtonLink>
        </main>
      </div>
    );
  }
  if (!locationId) return <Navigate to={`/sucursal?next=/favoritos/${id}`} replace />;
  return <Editor favorite={favorite} locationId={locationId} />;
}

/**
 * "Pedir" uses the changes only this time; "Guardar" keeps them in the favorite. The live sum
 * shows how the protein moves ("50 g → 82 g").
 */
function Editor({ favorite, locationId }: { favorite: Favorite; locationId: LocationId }) {
  const navigate = useNavigate();
  const { menu, menuById, extrasById } = useClientData(locationId);
  const savedName = useProfile((state) => state.name);
  const updateFavorite = useProfile((state) => state.updateFavorite);
  const removeFavorite = useProfile((state) => state.removeFavorite);
  const restoreFavorite = useProfile((state) => state.restoreFavorite);
  const [name, setName] = useState(favorite.name);
  const [lines, setLines] = useState<CartLine[]>(favorite.items);
  const [addOpen, setAddOpen] = useState(false);
  useDocumentTitle(`Editar ${favorite.name} · Grano`);
  const checkout = useCheckout({ lines, locationId, menuById, extrasById });
  const { summary } = checkout;

  const before = useMemo(
    () => resolveCart(favorite.items, menuById, extrasById, locationId).nutrition.protein,
    [favorite.items, menuById, extrasById, locationId],
  );
  const after = summary.nutrition.protein;

  const save = () => {
    updateFavorite(favorite.id, { name: name.trim() || favorite.name, items: lines });
    toast(`Guardamos los cambios de “${name.trim() || favorite.name}”`);
    navigate('/');
  };

  const remove = () => {
    removeFavorite(favorite.id);
    toast(`Borraste “${favorite.name}”`, {
      action: { label: 'Deshacer', onAction: () => restoreFavorite(favorite) },
    });
    navigate('/');
  };

  const addItem = (item: MenuItem) => {
    setLines((current) => addLine(current, { menuId: item.id, qty: 1, extras: [], notes: '' }));
    announce(`Agregaste ${item.name}`);
  };

  return (
    <div className={styles.page}>
      <ClientHeader back={{ to: '/', label: 'Inicio' }} />
      <main className={styles.main}>
        <h1 className={styles.title}>Editar favorito</h1>
        <TextField
          label="Nombre"
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
        />

        <ul className={styles.lines}>
          {summary.lines.map((resolved) => {
            const { line, item, issue } = resolved;
            const label = item?.name ?? 'Producto que ya no está';
            const scoopId = `scoop-${resolved.key}`;
            return (
              <li key={resolved.key} className={styles.line}>
                <div className={styles.lineTop}>
                  <p className={styles.lineName}>{label}</p>
                  <Stepper
                    value={line.qty}
                    label={label}
                    onChange={(qty) =>
                      setLines((current) => setLineQty(current, resolved.key, qty))
                    }
                  />
                </div>
                {issue && (
                  <p className={styles.issue}>
                    <IconSoldOut />
                    {issue === 'sold-out' ? 'Se acabó por hoy' : 'No hay en esta sucursal'}
                  </p>
                )}
                {item?.acceptsScoop && (
                  <div
                    className={styles.scoop}
                    data-on={line.extras.includes('scoop') || undefined}
                  >
                    <label htmlFor={scoopId}>
                      Scoop de proteína{' '}
                      <span className={styles.scoopMeta}>
                        +
                        {formatGrams(
                          (proteinWithScoop(item, extrasById) ?? 0) - item.nutrition.protein,
                        )}
                      </span>
                    </label>
                    <Switch
                      id={scoopId}
                      checked={line.extras.includes('scoop')}
                      onCheckedChange={(on) =>
                        setLines((current) =>
                          setLineExtras(current, resolved.key, on ? ['scoop'] : []),
                        )
                      }
                    />
                  </div>
                )}
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => setLines((current) => removeLine(current, resolved.key))}
                >
                  <IconTrash />
                  Quitar<span className="visually-hidden"> {label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <Button block onClick={() => setAddOpen(true)} aria-haspopup="dialog">
          <IconPlus />
          Agregar del menú
        </Button>

        <div className={styles.sum} aria-live="off">
          <span>Ahora suma</span>
          <span className={styles.sumValues}>
            {before !== after && <del className={styles.before}>{formatGrams(before)}</del>}
            <strong className={styles.after}>{formatGrams(after)}</strong>
            <span className="visually-hidden"> de proteína</span>
          </span>
        </div>

        {!savedName && (
          <NameField
            value={checkout.name}
            onChange={checkout.setName}
            error={checkout.nameError}
            inputRef={checkout.nameRef}
          />
        )}
        {(checkout.submitError || checkout.blockedReason || checkout.nameHint) && (
          <p className={styles.reason} role={checkout.submitError ? 'alert' : undefined}>
            {checkout.submitError ?? checkout.blockedReason ?? checkout.nameHint}
          </p>
        )}

        <button type="button" className={styles.delete} onClick={remove}>
          Borrar este favorito
        </button>
      </main>

      <div className={styles.footer}>
        <Button size="lg" onClick={save}>
          Guardar
        </Button>
        <Button
          variant="primary"
          size="lg"
          block
          onClick={checkout.submit}
          disabled={Boolean(checkout.blockedReason) || checkout.submitting}
        >
          {checkout.submitting ? 'Enviando…' : `Pedir · ${formatMoney(summary.total)}`}
        </Button>
      </div>

      <Sheet
        open={addOpen}
        onOpenChange={setAddOpen}
        wide="center"
        title="Agregar del menú"
        description="Toca + para sumarlo a este favorito."
      >
        <ul className={styles.menuList}>
          {menuAt(menu.data ?? [], locationId).map((item) => {
            const figures = rowNutrition(item, extrasById, false);
            return (
              <MenuRow
                key={item.id}
                item={item}
                soldOut={isSoldOutAt(item, locationId)}
                protein={figures.protein}
                sugar={null}
                withScoop={false}
                high={figures.high}
                onOpen={addItem}
                onQuickAdd={addItem}
              />
            );
          })}
        </ul>
      </Sheet>
    </div>
  );
}
