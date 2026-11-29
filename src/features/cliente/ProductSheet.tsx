import { useId, useState } from 'react';
import { CATEGORY_LABEL } from '../../domain/categories';
import { unitNutrition, unitPrice } from '../../domain/nutrition';
import type { CartLine, ExtrasById, MenuItem } from '../../domain/types';
import { formatGrams, formatMoney } from '../../lib/format';
import { announce } from '../../ui/announce';
import { Button } from '../../ui/Button';
import { TextAreaField } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { Stepper } from '../../ui/Stepper';
import { Switch } from '../../ui/Switch';
import { NutritionTable } from './NutritionTable';
import styles from './ProductSheet.module.css';

const NOTE_MAX = 120;

interface ProductSheetProps {
  item: MenuItem;
  soldOut: boolean;
  extrasById: ExtrasById;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (line: CartLine) => void;
}

/**
 * Bottom sheet at 375, centered dialog at 1280. Mount it with key={item.id} so quantity,
 * scoop and note start fresh for every product.
 */
export function ProductSheet({
  item,
  soldOut,
  extrasById,
  open,
  onOpenChange,
  onAdd,
}: ProductSheetProps) {
  const [qty, setQty] = useState(1);
  const [scoop, setScoop] = useState(false);
  const [note, setNote] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const scoopId = useId();

  const scoopExtra = item.acceptsScoop ? extrasById.get('scoop') : undefined;
  const extras: CartLine['extras'] = scoop ? ['scoop'] : [];
  const nutrition = unitNutrition(item, extras, extrasById);
  const total = unitPrice(item, extras, extrasById) * qty;

  const toggleScoop = (on: boolean) => {
    setScoop(on);
    const grams = unitNutrition(item, on ? ['scoop'] : [], extrasById).protein;
    announce(`Ahora ${formatGrams(grams)} de proteína`);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      wide="center"
      title={item.name}
      titleAside={<span>{formatMoney(item.price)}</span>}
      description={`${CATEGORY_LABEL[item.category]} · ${item.caffeine ? 'con cafeína' : 'sin cafeína'}`}
      footer={
        <Button
          variant="primary"
          size="lg"
          block
          disabled={soldOut}
          onClick={() => onAdd({ menuId: item.id, qty, extras, notes: note.trim() })}
        >
          {soldOut ? 'Se acabó por hoy' : `Agregar · ${formatMoney(total)}`}
        </Button>
      }
    >
      <div className={styles.body}>
        {scoopExtra && (
          <div className={styles.scoop} data-on={scoop || undefined}>
            <label htmlFor={scoopId} className={styles.scoopLabel}>
              Agregar {scoopExtra.name.toLocaleLowerCase('es-MX')}
              <span className={styles.scoopMeta}>
                +{formatGrams(scoopExtra.nutrition.protein)} · +{formatMoney(scoopExtra.price)}
              </span>
            </label>
            <Switch id={scoopId} checked={scoop} onCheckedChange={toggleScoop} />
          </div>
        )}

        <NutritionTable
          nutrition={nutrition}
          scoopGrams={scoop ? (scoopExtra?.nutrition.protein ?? 0) : 0}
        />
        <p className={styles.legend}>Valores aproximados por porción.</p>

        <div className={styles.qtyRow}>
          {noteOpen ? (
            <span className={styles.qtyLabel}>Cantidad</span>
          ) : (
            <button type="button" className={styles.noteLink} onClick={() => setNoteOpen(true)}>
              Agregar nota
            </button>
          )}
          <Stepper value={qty} onChange={setQty} label={item.name} />
        </div>

        {noteOpen && (
          <TextAreaField
            label="Nota para barra"
            hint="Ej. extra caliente"
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            autoFocus
          />
        )}
      </div>
    </Sheet>
  );
}
