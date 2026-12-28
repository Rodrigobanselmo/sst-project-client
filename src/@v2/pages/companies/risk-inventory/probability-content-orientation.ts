/** Textual probability states override horizontal presentation; empty markers do not. */
export function probabilityContentIsVertical(
  text: string,
  configuredVertical: boolean,
): boolean {
  const value = text.trim();
  return configuredVertical || (!!value && !/^(?:[0-9]+|[-—–])$/.test(value));
}
