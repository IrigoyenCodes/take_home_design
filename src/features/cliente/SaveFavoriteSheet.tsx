import { useState } from 'react';
import { suggestFavoriteName } from '../../domain/favorites';
import type { CartLine } from '../../domain/types';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { toast } from '../../ui/toast';
import styles from './SaveFavoriteSheet.module.css';

interface SaveFavoriteSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: CartLine[];
}

/** "Ponle nombre": suggested from what you trained today, one tap to keep it. */
export function SaveFavoriteSheet({ open, onOpenChange, lines }: SaveFavoriteSheetProps) {
  const training = useProfile((state) => state.today?.training);
  const saveFavorite = useProfile((state) => state.saveFavorite);
  const suggested = suggestFavoriteName(training);
  const options = [...new Set([suggested, 'Lo de siempre', 'Mañana de oficina'])];
  const [name, setName] = useState(suggested);
  const [error, setError] = useState<string | undefined>();

  const save = () => {
    const clean = name.trim();
    if (!clean) {
      setError('Ponle un nombre para encontrarlo rápido.');
      return;
    }
    saveFavorite(clean, lines);
    onOpenChange(false);
    toast(`Guardamos “${clean}” en tus favoritos`);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      wide="center"
      title="¿Lo guardamos como favorito?"
      description="La próxima vez lo pides en 2 toques desde el inicio."
      footer={
        <div className={styles.footer}>
          <Button variant="primary" size="lg" block onClick={save}>
            Guardar
          </Button>
          <Button variant="ghost" block onClick={() => onOpenChange(false)}>
            Ahora no
          </Button>
        </div>
      }
    >
      <div className={styles.body}>
        <TextField
          label="Ponle nombre"
          value={name}
          error={error}
          maxLength={40}
          onChange={(event) => {
            setName(event.target.value);
            setError(undefined);
          }}
        />
        <div className={styles.chips} role="group" aria-label="Nombres sugeridos">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.chip}
              aria-pressed={name === option}
              onClick={() => setName(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
