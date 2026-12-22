// One error shape for the whole app: a type for logic, plus text for the user.
export class ApiError extends Error {
  constructor(type, title, message) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.title = title;
  }
}

const PROVIDER_HELP = {
  OLLAMA: [
    'Ollama could not answer',
    'Check that Ollama is running (ollama serve) and the model is pulled, or switch to Gemini and retry.',
  ],
  GEMINI: [
    'Gemini could not answer',
    'Check the Gemini API key, quota and internet connection on the backend, or switch to Ollama and retry.',
  ],
};

export function notFoundError() {
  return new ApiError(
    'CONVERSATION_NOT_FOUND',
    'Conversation not found',
    'It may have been deleted, or the link is wrong.',
  );
}

/**
 * Turns an Axios error into an ApiError.
 * Pass `provider` for chat calls, so a server error names the right AI provider.
 */
export function toApiError(error, { provider } = {}) {
  if (error instanceof ApiError) return error;

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError(
      'TIMEOUT',
      'The reply took too long',
      'The backend may still be working on it. Wait a moment, then retry.',
    );
  }

  const status = error.response?.status;
  const body = error.response?.data;

  if (!error.response || body?.code === 'BACKEND_UNAVAILABLE') {
    return new ApiError(
      'BACKEND_UNAVAILABLE',
      'Backend not reachable',
      'Start the Spring Boot app, check its URL in .env, then retry.',
    );
  }

  if (status === 404) return notFoundError();

  if (status === 414 || status === 431) return messageTooLongError();

  if (status === 408 || status === 504) {
    return new ApiError('TIMEOUT', 'The reply took too long', 'Wait a moment, then retry.');
  }

  if (status === 400) {
    return new ApiError(
      'BAD_REQUEST',
      'The backend rejected this request',
      'The conversation ID or message may be invalid. Check the Spring Boot log for the reason.',
    );
  }

  if (status === 401 || status === 403) {
    return new ApiError('FORBIDDEN', 'Access denied', 'The backend refused this request. Check its security and CORS settings.');
  }

  if (provider && (status >= 500 || status === 429)) {
    const [title, message] = PROVIDER_HELP[provider];
    return new ApiError('PROVIDER_ERROR', title, `${message} The Spring Boot log has the exact cause.`);
  }

  return new ApiError(
    'SERVER_ERROR',
    'The backend returned an error',
    `Status ${status}. Check the Spring Boot log, then retry.`,
  );
}

export function messageTooLongError() {
  return new ApiError(
    'MESSAGE_TOO_LONG',
    'Message too long',
    'The backend currently receives messages in the URL, which limits their size. Send it in smaller parts.',
  );
}
