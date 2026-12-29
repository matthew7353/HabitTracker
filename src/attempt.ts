/** Czeka na zapis i mówi użytkownikowi, jeśli się nie udał. Po błędzie zwraca undefined. */
export async function attempt<T>(write: Promise<T>): Promise<{ value: T } | undefined> {
  try {
    return { value: await write };
  } catch (error) {
    console.error(error);
    window.alert('Nie udało się zapisać zmiany. Spróbuj ponownie.');
    return undefined;
  }
}
