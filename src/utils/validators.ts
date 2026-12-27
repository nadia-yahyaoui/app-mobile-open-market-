export const isValidEmail = (email: string) => {
  // Format standard: texte@texte.texte
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const isValidPhone = (phone: string) => {
  // Accepte les formats français (06, 07) et internationaux (+33, etc.)
  // Minimum 10 chiffres, maximum 15 (norme internationale)
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, ""); // Enlève les espaces et tirets
  const regex = /^(\+?\d{1,3})?[0-9]{9,12}$/;
  return regex.test(cleanPhone);
};

export const isValidZipCode = (zip: string) => {
  // Code postal à 5 chiffres (France/Maroc/etc.)
  const regex = /^\d{5}$/;
  return regex.test(zip);
};
