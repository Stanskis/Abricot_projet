export const statusColorMap: Record<string, string> = {
  TODO: 'text-red-600 bg-red-100',
  IN_PROGRESS: 'text-yellow-600 bg-orange-100',
  DONE: 'text-green-600 bg-green-100',
  CANCELLED: 'text-gray-500 bg-gray-100',
};

export const statusLabelMap: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminé',
  CANCELLED: 'Annulé',
};
