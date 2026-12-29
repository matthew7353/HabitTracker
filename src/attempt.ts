/** Czeka na zapis i mówi użytkownikowi, jeśli się nie udał. Zwraca, czy się udał. */
export async function attempt(write: Promise<unknown>): Promise<boolean> {
  try {
    await write;
    return true;
  } catch (error) {
    console.error(error);
    window.alert('Nie udało się zapisać zmiany. Spróbuj ponownie.');
    return false;
  }
}
