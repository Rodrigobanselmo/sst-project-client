/** Locate only the central conclusion phrase, preserving plain text and its offsets. */
export function periculosidadeConclusionEmphasis(
  text: string,
): { offset: number; length: number }[] {
  const match =
    /não (?:se caracteriza|caracterizam|caracteriza) periculosidade|caracteriza-se periculosidade|caracterizam periculosidade|caracteriza (?:condição de )?periculosidade|reconheço a periculosidade|conclui-se pelo direito ao adicional de periculosidade|(?:ainda )?não permitem concluir(?: a periculosidade| o enquadramento)?/i.exec(
      text,
    );
  return match ? [{ offset: match.index, length: match[0].length }] : [];
}
