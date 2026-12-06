/** Uma opção médica desmarcada significa não; nunca deve desaparecer do JSON. */
export function withCatMedicalFlags<
  T extends { isIndInternacao?: boolean; isIndAfast?: boolean },
>(data: T) {
  return {
    ...data,
    isIndInternacao: data.isIndInternacao ?? false,
    isIndAfast: data.isIndAfast ?? false,
  };
}
