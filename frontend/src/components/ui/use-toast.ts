import { useUIStore } from '@/lib/stores/ui.store';

interface ToastOptions {
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

export function useToast() {
  const addToast = useUIStore((state) => state.toast.success);
  const addErrorToast = useUIStore((state) => state.toast.error);

  const toast = ({ title, description, variant = 'default' }: ToastOptions) => {
    const message = description ? `${title}: ${description}` : title;
    
    if (variant === 'error') {
      addErrorToast(message);
    } else {
      addToast(message);
    }
  };

  return { toast };
}