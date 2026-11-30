import type { ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router';
import type { LinkProps } from 'react-router';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'ink';
  /** md = 44 px (minimum target), lg = 56 px (barra primary actions). */
  size?: 'md' | 'lg';
  block?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  block = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[styles.button, className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
      data-block={block || undefined}
      {...props}
    />
  );
}

type ButtonLinkProps = LinkProps & Pick<ButtonProps, 'variant' | 'size' | 'block'>;

/** Navigation that looks like a button ("Ir al inicio"). Still a link for assistive tech. */
export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  block = false,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={[styles.button, className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
      data-block={block || undefined}
      {...props}
    />
  );
}
