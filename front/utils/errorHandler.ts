// Type pour les erreurs RTK Query
interface ApiError {
  status: number;
  data?: {
    message?: string;
  };
  message?: string;
}

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as ApiError).status === 'number'
  );
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    switch (error.status) {
      case 401:
        return 'Email ou mot de passe incorrect';
      case 409:
        return 'Cet email est déjà utilisé';
      case 400:
        return error.data?.message || 'Données invalides';
      case 500:
        return 'Erreur serveur, réessayez plus tard';
      default:
        return error.data?.message || 'Une erreur est survenue';
    }
  }
  return 'Une erreur est survenue';
}