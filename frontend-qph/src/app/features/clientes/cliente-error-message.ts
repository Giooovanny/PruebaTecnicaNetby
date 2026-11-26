import { HttpErrorResponse } from '@angular/common/http';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getClienteErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  const body: unknown = error.error;
  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (!isRecord(body)) {
    return fallback;
  }

  if (Array.isArray(body['errors'])) {
    const messages = body['errors']
      .map((item: unknown) => {
        if (typeof item === 'string') {
          return item;
        }
        if (isRecord(item)) {
          const message = item['defaultMessage'] ?? item['message'];
          return typeof message === 'string' ? message : null;
        }
        return null;
      })
      .filter((message): message is string => message !== null && message.length > 0);

    if (messages.length > 0) {
      return messages.join('. ');
    }
  }

  return typeof body['message'] === 'string' ? body['message'] : fallback;
}
