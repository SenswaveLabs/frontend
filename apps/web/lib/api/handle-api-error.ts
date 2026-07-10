import { toast } from 'sonner';
import { extractApiErrorMessages } from '@/lib/schemas/api-error';
import { ApiError } from './errors';

export function handleApiError(err: unknown, defaultMessage?: string): void {
  if (err instanceof ApiError) {
    if (err.status === 0) {
      if (err.message) {
        toast.error(err.message);
        return;
      }
    }

    const messages = extractApiErrorMessages(err.data);
    if (messages.length > 0) {
      for (const msg of messages) {
        toast.error(msg);
      }
      return;
    }

    if (defaultMessage) {
      toast.error(defaultMessage);
      return;
    }

    if (err.message) {
      toast.error(err.message);
      return;
    }
  }

  if (err instanceof Error && err.message) {
    toast.error(err.message);
    return;
  }

  if (defaultMessage) {
    toast.error(defaultMessage);
  }
}
