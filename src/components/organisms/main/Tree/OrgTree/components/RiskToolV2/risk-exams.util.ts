export const examOccurrenceKey = (
  data: { id?: string; riskId?: string } | undefined,
  riskId?: string,
) => data?.id || riskId || data?.riskId || '';
export const hasSpecificExams = (data?: {
  standardExams?: boolean;
  exams?: { examsRiskData?: { isStandard?: boolean } }[];
}) =>
  data?.standardExams === false ||
  !!data?.exams?.some((exam) => !exam.examsRiskData?.isStandard);

export function contextualExamEntries<
  T extends { key: string; fallback?: boolean },
>(records: Iterable<T>): T[] {
  return Array.from(
    new Map(
      Array.from(records)
        .sort((a, b) => Number(!!b.fallback) - Number(!!a.fallback))
        .map((entry) => [entry.key, entry]),
    ).values(),
  );
}
