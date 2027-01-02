import type { ImpactChecks, ImpactEntry } from './impact-review-state';
import { sameSample } from './impact-review-state';

type Stamp = { actor: number; at: string; rev: number };
type Decision = {
  action:
    | 'KEEP'
    | 'CONFIRM'
    | 'PENDING'
    | 'WITHDRAW'
    | 'INVALIDATE'
    | 'UNSPECIFIED';
  active: boolean;
  confirmation: Stamp | null;
  previousRev: number | null;
  invalidatedBy: string[];
  reason?: string;
};
export type DecisionAudit = Stamp & {
  index: number;
  version: 1;
  review: Decision;
  adopt: Decision;
};
export type HistoryEvent = {
  action: string;
  actor: { name: string };
  createdAt: string;
  snapshot: {
    index: number;
    rev: number;
    professionalDecisions?: DecisionAudit;
  };
};
export type DecisionKey = 'review' | 'adopt';
export const decisionLabels = {
  review: 'Revisão técnica',
  adopt: 'Conclusão da NR-15',
};
const causes: Record<string, string> = {
  SAMPLE: 'dados da avaliação',
  EQUIPMENT: 'equipamentos',
  POLICY: 'política da empresa',
  RESULT: 'resultado técnico',
};
export function auditFor(event?: HistoryEvent) {
  const audit = event?.snapshot.professionalDecisions;
  return event?.action === 'SAVE' &&
    audit?.version === 1 &&
    audit.index === event.snapshot.index &&
    audit.rev === event.snapshot.rev
    ? audit
    : undefined;
}
function validStamp(stamp?: Stamp | null) {
  return (
    !!stamp &&
    Number.isSafeInteger(stamp.actor) &&
    stamp.actor > 0 &&
    stamp.rev > 0 &&
    Number.isFinite(Date.parse(stamp.at))
  );
}
export function decisionText(
  key: DecisionKey,
  audit: DecisionAudit | undefined,
  events: HistoryEvent[],
  legacy?: boolean,
) {
  const d = audit?.[key];
  const status =
    legacy === undefined
      ? 'Decisão individual indisponível'
      : legacy
        ? key === 'review'
          ? 'Confirmada'
          : 'Adotada'
        : key === 'review'
          ? 'Sem confirmação'
          : 'Sem adoção';
  if (!audit || !d || d.action === 'UNSPECIFIED')
    return (
      (d
        ? d.active
          ? 'Declaração marcada'
          : 'Declaração desmarcada'
        : status) + ' · Sem registro individual de autoria.'
    );
  const actions = {
    KEEP: 'Confirmação preservada',
    CONFIRM: d.previousRev ? 'Nova confirmação' : 'Confirmação',
    WITHDRAW: 'Retirada voluntária',
    PENDING: 'Sem adoção',
    INVALIDATE: 'Invalidação automática',
  };
  const parts: string[] = [actions[d.action]];
  if (d.previousRev) parts.push('Revisão anterior ' + d.previousRev);
  const stamp = d.action === 'WITHDRAW' ? audit : d.confirmation;
  if (stamp && validStamp(stamp)) {
    const owner = events.find((event) => {
      const a = auditFor(event);
      return (
        a?.index === audit.index &&
        a.rev === stamp.rev &&
        a.at === stamp.at &&
        a.actor === stamp.actor
      );
    });
    parts.push(
      (d.action === 'WITHDRAW' ? 'Retirada' : 'Confirmação') +
        ' na revisão ' +
        stamp.rev,
      owner?.actor?.name || 'Profissional nº ' + stamp.actor,
      new Date(stamp.at).toLocaleString('pt-BR'),
    );
  } else if (d.active) parts.push('Autoria individual indisponível');
  if (d.invalidatedBy?.length)
    parts.push(
      'Confirmação anterior invalidada por alteração em ' +
        d.invalidatedBy.map((x) => causes[x] || x).join(', '),
    );
  if (d.reason) parts.push('Justificativa da correção · ' + d.reason);
  return parts.join(' · ');
}
export function planDecisions(
  checks: ImpactChecks,
  entry: ImpactEntry | undefined,
  index: number,
  sample: ImpactEntry['sample'],
  policy: ImpactEntry['policy'],
  result: ImpactEntry['result'],
) {
  const audit = entry?.professionalDecisions;
  const reasons: string[] = [];
  if (entry) {
    if (!sameSample(entry.sample, sample)) reasons.push('dados da avaliação');
    if (
      ['instrument', 'calibrator'].some(
        (k) =>
          entry.sample.fields[k + 'Version'] !== sample.fields[k + 'Version'] ||
          entry.sample.fields[k] !== sample.fields[k],
      )
    )
      reasons.push('equipamentos');
    if (
      entry.policy?.revision !== policy.revision ||
      entry.policy.mode !== policy.mode
    )
      reasons.push('política da empresa');
    if (
      (Object.keys(result) as (keyof typeof result)[]).some(
        (k) => JSON.stringify(result[k]) !== JSON.stringify(entry.result?.[k]),
      )
    )
      reasons.push('resultado técnico');
  }
  const official = checks.origin === 'official';
  const canKeep = (key: DecisionKey) =>
    !reasons.length &&
    audit?.version === 1 &&
    audit.rev === entry?.rev &&
    audit.index === index &&
    audit.actor === entry.actor &&
    audit.at === entry.at &&
    audit[key]?.active &&
    validStamp(audit[key].confirmation);
  const checked = (key: DecisionKey) =>
    checks[key] && (official || !!checks.explicit?.[key] || !!canKeep(key));
  const review = checked('review'),
    adopt = checked('adopt');
  const withdrawal = !!entry?.adopt && !!checks.withdrawn;
  const needsChoice =
    !official && !!entry?.adopt && !adopt && !withdrawal && !reasons.length;
  const command = {
    baseRev: entry?.rev ?? 0,
    review: checks.explicit?.review ? 'CONFIRM' : 'KEEP',
    adopt: adopt
      ? checks.explicit?.adopt
        ? 'CONFIRM'
        : 'KEEP'
      : withdrawal
        ? 'WITHDRAW'
        : 'PENDING',
  };
  const preview = (key: DecisionKey) => {
    if (official) return 'Sem nova decisão';
    if (checked(key))
      return checks.explicit?.[key]
        ? 'Nova confirmação'
        : 'Preservar confirmação e autoria';
    if (key === 'adopt' && withdrawal) return 'Retirada voluntária da adoção';
    if (key === 'adopt' && needsChoice)
      return 'Decisão necessária · confirme novamente ou indique a retirada';
    if (entry?.[key] && reasons.length)
      return 'Confirmação invalidada · alteração em ' + reasons.join(', ');
    return key === 'review' ? 'Confirmação necessária' : 'Sem adoção';
  };
  return {
    review,
    adopt,
    needsChoice,
    withdrawal,
    command: !official && review && !needsChoice ? command : undefined,
    preview,
  };
}
export type DecisionPlan = ReturnType<typeof planDecisions>;
