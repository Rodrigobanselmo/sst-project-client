/** Applied forms and every view/modal opened in their route keep their toolbar skin. */
export function isUi04ToolbarEnabled(
  optIn: boolean,
  pathname: string,
): boolean {
  if (!optIn) return false;
  const path = pathname.split(/[?#]/)[0];
  return !(
    /^\/formulario(?:\/|$)/.test(path) ||
    /\/formularios\/aplicados\//.test(path) ||
    /\/formularios\/consolidado(?:\/|$)/.test(path)
  );
}
