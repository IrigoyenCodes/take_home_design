import { create } from 'zustand';

// The app's single polite live region (mounted once in App). Components never create their
// own: they call announce(). Each message gets a new key so repeating the same text is still
// read out ("#102 pasó a Preparando" twice in a row).

interface AnnouncerState {
  message: string;
  key: number;
}

export const useAnnouncer = create<AnnouncerState>()(() => ({ message: '', key: 0 }));

export function announce(message: string) {
  useAnnouncer.setState((state) => ({ message, key: state.key + 1 }));
}
