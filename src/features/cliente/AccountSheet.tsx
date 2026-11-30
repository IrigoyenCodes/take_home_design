import { useState } from 'react';
import { Link } from 'react-router';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { toast } from '../../ui/toast';
import styles from './AccountSheet.module.css';

interface AccountSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** No password: the account lives on this phone (an assumption stated in the README). */
export function AccountSheet({ open, onOpenChange }: AccountSheetProps) {
  const savedName = useProfile((state) => state.name);
  const setName = useProfile((state) => state.setName);
  const favorites = useProfile((state) => state.favorites.length);
  const [name, setDraft] = useState(savedName);

  const save = () => {
    setName(name);
    onOpenChange(false);
    toast('Listo, guardamos tu nombre');
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      wide="center"
      title="Tu cuenta"
      description="Vive en este celular: sin contraseña. Si cambias de celular, empiezas de cero."
      footer={
        <Button variant="primary" size="lg" block onClick={save}>
          Guardar
        </Button>
      }
    >
      <div className={styles.body}>
        <TextField
          label="Tu nombre"
          hint="Así te llamamos en barra."
          autoComplete="given-name"
          value={name}
          onChange={(event) => setDraft(event.target.value)}
        />
        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>Favoritos guardados</dt>
            <dd>{favorites}</dd>
          </div>
          <div className={styles.fact}>
            <dt>Lo que entrenaste hoy</dt>
            <dd>
              <Link to="/hoy" className={styles.link}>
                Cambiar
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </Sheet>
  );
}
