import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  bannerPrivacyText,
  defaultBannerTexts,
  campaignBannerIntro,
  defaultPsychosocialBannerTexts,
  isOrganizationalClimateForm,
  resolvedCampaignBannerTexts,
} from './campaignBannerContent.ts';

test('privacy distinguishes shared anonymous, individual anonymous and identified access', () => {
  const shared = bannerPrivacyText({
    isAnonymous: true,
    isShareableLink: true,
  });
  assert.match(shared, /sem necessidade de cadastro/);
  assert.match(shared, /reduzir o risco/);
  assert.match(
    bannerPrivacyText({ isAnonymous: true, isShareableLink: false }),
    /controle de participação/,
  );
  assert.match(
    bannerPrivacyText({ isAnonymous: false, isShareableLink: true }),
    /não está configurada como anônima/,
  );
});
test('generic draft uses campaign facts without inventing instrument or contact', () => {
  const texts = defaultBannerTexts({
    name: 'Clima SEFAZ',
    description: 'Avaliar o ambiente de trabalho',
  });
  assert.match(texts.intro, /Clima SEFAZ/);
  assert.match(texts.intro, /Avaliar o ambiente de trabalho/);
  assert.doesNotMatch(JSON.stringify(texts), /COPSOQ|PGR|\(51\)/);
});

test('generated introduction follows the current campaign name after a new cycle or rename', () => {
  const description = 'Avaliar o ambiente de trabalho.';
  const old = defaultBannerTexts({
    name: 'PESQUISA SEFAZ-BA 2025',
    description,
  }).intro;
  const application = {
    name: 'Pesquisa de Clima Organizacional 2026',
    description,
    bannerIntroText: old,
  };
  assert.equal(
    campaignBannerIntro(application),
    defaultBannerTexts(application).intro,
  );
  assert.doesNotMatch(campaignBannerIntro(application), /2025/);
});
test('authored introductions and historical references are preserved', () => {
  const bannerIntroText =
    'Em 2025 ouvimos vocês. Participe da pesquisa de 2026!';
  assert.equal(
    campaignBannerIntro({
      name: 'Clima 2026',
      description: 'Objetivo',
      bannerIntroText,
    }),
    bannerIntroText,
  );
});

test('creation suggestions match the default psychosocial banner and custom texts win', () => {
  const application = {
    name: 'Campanha teste',
    form: { type: 'PSYCHOSOCIAL', name: 'COPSOQ III — Médio' },
  } as any;
  const defaults = defaultPsychosocialBannerTexts('Empresa teste');
  assert.deepEqual(
    resolvedCampaignBannerTexts(application, 'Empresa teste'),
    defaults,
  );
  assert.match(defaults.intro, /Empresa teste/);
  assert.deepEqual(
    resolvedCampaignBannerTexts(
      {
        ...application,
        bannerIntroText: 'Texto personalizado',
        bannerWhyText: 'Motivo personalizado',
        bannerContactText: 'Contato personalizado',
      },
      'Empresa teste',
    ),
    {
      intro: 'Texto personalizado',
      why: 'Motivo personalizado',
      contact: 'Contato personalizado',
    },
  );
  assert.deepEqual(
    resolvedCampaignBannerTexts(
      {
        ...application,
        bannerIntroText: '',
        bannerWhyText: '   ',
        bannerContactText: '',
      },
      'Empresa teste',
    ),
    defaults,
  );
});

test('ABFM F1 uses its own methodology and unknown instruments do not inherit COPSOQ', () => {
  const application = {
    name: 'Pesquisa',
    form: {
      name: 'ABFM — F1 — Questionário Psicossocial (Reduzido) — 27 Perguntas',
    },
  } as any;
  const texts = resolvedCampaignBannerTexts(application, 'Empresa teste');
  assert.match(texts.intro, /ABFM F1/);
  assert.match(texts.intro, /27 perguntas/);
  assert.match(texts.why, /forma agregada/);
  assert.doesNotMatch(
    JSON.stringify(texts),
    /COPSOQ|Copenhagen|Danish|jurídico|McDonald/,
  );
  assert.doesNotMatch(
    JSON.stringify(
      resolvedCampaignBannerTexts(
        { ...application, form: { name: 'Pesquisa de clima própria' } },
        'Empresa teste',
      ),
    ),
    /COPSOQ|Copenhagen|Danish/,
  );
  const custom = {
    ...application,
    bannerWhyText: 'Texto editado pela empresa',
  };
  assert.equal(
    resolvedCampaignBannerTexts(custom, 'Empresa teste').why,
    custom.bannerWhyText,
  );
});

test('organizational climate gets broad survey copy even for NORMAL forms', () => {
  const application = {
    name: 'Pesquisa de clima',
    form: { name: 'Pesquisa de Clima Organizacional', type: 'NORMAL' },
  } as any;
  assert.equal(isOrganizationalClimateForm(application.form.name), true);
  assert.equal(isOrganizationalClimateForm('ABFM F1'), false);
  assert.equal(isOrganizationalClimateForm(undefined), false);
  const texts = resolvedCampaignBannerTexts(application, 'SEFAZ BAHIA');
  assert.match(texts.intro, /SEFAZ BAHIA/);
  assert.match(texts.why, /cultura e a comunicação/);
  assert.match(texts.why, /diversidade, equidade e inclusão/);
  assert.doesNotMatch(
    JSON.stringify(texts),
    /COPSOQ|ABFM|PGR|NR-01|27 perguntas/,
  );
  assert.equal(
    resolvedCampaignBannerTexts(
      { ...application, bannerWhyText: 'Minha mensagem' },
      'SEFAZ BAHIA',
    ).why,
    'Minha mensagem',
  );
});
