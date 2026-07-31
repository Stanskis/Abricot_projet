export const validateEmail = (value: string) => {
  if (!value) return "L'email est requis";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value) ? true : "Format d'email invalide";
};

export const validatePassword = (value: string) => {
  if (!value) return 'Le mot de passe est requis';
  if (value.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
  return true;
};
