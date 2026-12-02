import type { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';

export type BannerTexts = { intro: string; why: string; contact: string };
export const bannerLimits = { intro: 450, why: 650, contact: 250 };
export function defaultBannerTexts(
  application: Pick<FormApplicationReadModel, 'name' | 'description'>,
): BannerTexts {
  return {
    intro:
      `Participe da campanha ${application.name}. ${application.description?.trim() || 'Sua participação contribui para compreender o tema desta pesquisa.'}`.slice(
        0,
        450,
      ),
    why: 'Sua participação ajuda a identificar percepções e oportunidades de melhoria relacionadas ao objetivo desta pesquisa. Leia cada pergunta com atenção e compartilhe sua experiência.',
    contact: 'Em caso de dúvidas, procure a equipe responsável pela campanha.',
  };
}
/** Rebuild only the exact generated introduction; preserve authored copy. */
export function campaignBannerIntro(
  application: Pick<
    FormApplicationReadModel,
    'name' | 'description' | 'bannerIntroText'
  >,
): string {
  const saved = application.bannerIntroText?.trim();
  if (!saved) return defaultBannerTexts(application).intro;
  const prefix = 'Participe da campanha ';
  const description =
    application.description?.trim() ||
    'Sua participação contribui para compreender o tema desta pesquisa.';
  const suffix = `. ${description}`;
  if (saved.startsWith(prefix) && saved.endsWith(suffix)) {
    const previousName = saved.slice(prefix.length, -suffix.length);
    if (
      previousName &&
      defaultBannerTexts({
        name: previousName,
        description: application.description,
      }).intro === saved
    ) {
      return defaultBannerTexts(application).intro;
    }
  }
  return saved;
}

export function bannerPrivacyText(
  application: Pick<
    FormApplicationReadModel,
    'isAnonymous' | 'isShareableLink'
  >,
): string {
  if (!application.isAnonymous)
    return 'Esta campanha não está configurada como anônima. As respostas podem estar associadas à identificação do participante.';
  if (application.isShareableLink)
    return 'Participação anônima por link compartilhado, sem necessidade de cadastro de empregado. No acesso por este link, as respostas não são vinculadas ao cadastro de um funcionário. O sistema utiliza barreiras de proteção para reduzir o risco de identificação dos respondentes.';
  return 'Esta campanha está configurada como anônima. O acesso individual pode permitir o controle de participação, enquanto o sistema protege o vínculo entre a pessoa e suas respostas e aplica barreiras para reduzir o risco de identificação nos resultados.';
}

const DEFAULT_INTRO_TEXT = (companyName: string) =>
  `O Programa de Gerenciamento de Riscos (PGR) está em andamento na ${companyName}, com ações voltadas para identificar os Fatores de Riscos Psicossociais (FRPS) no ambiente laboral.`;

const DEFAULT_WHY_TEXT =
  'Estamos aplicando o Copenhagen Psychosocial Questionnaire (COPSOQ III), um instrumento internacionalmente reconhecido e desenvolvido pelo Danish National Institute for Occupational Health. O questionário é anônimo e individual, garantindo total sigilo nas respostas. Ele nos ajudará a compreender os desafios psicossociais no trabalho e a planejar soluções eficazes para promover saúde mental e bem-estar.';

const DEFAULT_CONTACT_TEXT =
  'Entre em contato com o setor de RH da sua empresa ou diretamente com a SimpleSST: (51) 98348-5050';

export function defaultPsychosocialBannerTexts(
  companyName: string,
): BannerTexts {
  return {
    intro: DEFAULT_INTRO_TEXT(companyName),
    why: DEFAULT_WHY_TEXT,
    contact: DEFAULT_CONTACT_TEXT,
  };
}

export function isOrganizationalClimateForm(name?: string): boolean {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .includes('CLIMAORGANIZACIONAL');
}

/** Defaults follow the named instrument, not just the psychosocial category.
 * ABFM copy follows the methodology in essential technical report models 31/33.
 */
export function defaultCampaignBannerTexts(
  application: Pick<FormApplicationReadModel, 'name' | 'description'> & {
    form: { name?: string };
  },
  companyName: string,
): BannerTexts {
  const modelName = (application.form.name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (isOrganizationalClimateForm(application.form.name)) {
    return {
      intro: `Participe da Pesquisa de Clima Organizacional da ${companyName}. Queremos conhecer sua percepção sobre o ambiente de trabalho e os diferentes aspectos da vida na organização.`,
      why: 'Sua participação ajuda a compreender a cultura e a comunicação organizacional, a saúde e o bem-estar, a segurança no trabalho e as práticas de diversidade, equidade e inclusão. As respostas e sugestões apoiarão ações de gestão de pessoas e melhorias no ambiente de trabalho.',
      contact:
        'Em caso de dúvidas, procure a equipe responsável pela pesquisa de clima organizacional ou o setor de gestão de pessoas.',
    };
  }
  if (/COPSOQ(?:III|3)/.test(modelName)) {
    return defaultPsychosocialBannerTexts(companyName);
  }
  if (/ABFM.*F1/.test(modelName)) {
    return {
      intro: `Estamos realizando uma pesquisa sobre o ambiente de trabalho na ${companyName}, com o questionário simplificado ABFM F1, de 27 perguntas, para apoiar o mapeamento de fatores psicossociais relacionados ao trabalho.`,
      why: 'Suas respostas ajudam a compreender a organização do trabalho, comunicação, apoio, liderança, reconhecimento, relações interpessoais e equilíbrio entre trabalho e vida pessoal. Os resultados são analisados de forma agregada para orientar a avaliação técnica dos fatores psicossociais e as ações de prevenção e melhoria do ambiente de trabalho.',
      contact: DEFAULT_CONTACT_TEXT,
    };
  }
  return defaultBannerTexts(application);
}

export function resolvedCampaignBannerTexts(
  application: FormApplicationReadModel,
  companyName = 'SimpleSST',
): BannerTexts {
  const defaults = defaultCampaignBannerTexts(application, companyName);
  return {
    intro: application.bannerIntroText?.trim()
      ? campaignBannerIntro(application)
      : defaults.intro,
    why: application.bannerWhyText?.trim() || defaults.why,
    contact: application.bannerContactText?.trim() || defaults.contact,
  };
}
