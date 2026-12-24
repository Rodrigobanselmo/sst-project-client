import { annex13ControlsNarrative, annex13ScenarioParts } from './annex13-scenario-narrative';

describe('Anexo 13: controles com atividade direta', () => {
  it('integra o controle existente sem depender de texto adicional na atividade', () => {
    const activity = 'Lubrificação de bomba com óleo mineral.';
    const row = { adms: [{ medName: 'Treinamento e Educação: Programa de treinamento contínuo sobre manuseio seguro.' }], recs: [{ recName: 'Substituir o produto por alternativa menos tóxica.' }] };
    const parts = annex13ScenarioParts(activity);
    expect(parts).toEqual({ activity, controls: '' });
    const text = annex13ControlsNarrative(row, parts.controls);
    expect(text).toContain('A análise da exposição considera as medidas de controle existentes: Programa de treinamento contínuo sobre manuseio seguro. A existência dessas medidas');
    expect(text).not.toContain('Treinamento e Educação:');
    expect(text).not.toContain('..');
    expect(text).not.toContain('Substituir');
    expect(text).toContain('não comprova eliminação ou neutralização');
  });

  it('mantém controles distintos e referências técnicas sem duplicar pontuação', () => {
    const text = annex13ControlsNarrative({ engs: [{ medName: 'Ventilação local.' }], adms: [{ medName: 'NR-10: autorização para acesso.' }, { medName: 'Ventilação local' }] }, '');
    expect(text).toContain('Ventilação local; NR-10: autorização para acesso. A existência');
    expect(text.match(/Ventilação local/g)).toHaveLength(1);
    expect(text).not.toContain('.;');
  });

  it('não apresenta recomendações futuras nem ausência explícita como controles existentes', () => {
    expect(annex13ControlsNarrative({ engs: [{ isNotAnMeasure: true, name: 'Nenhuma medida' }], epis: [{ isNotAnEpi: true, equipment: 'Nenhum EPI' }], recs: [{ recName: 'Ventilação a implantar.' }] }, '')).toBe('');
  });

  it('preserva o parágrafo legado e a redação livre do profissional', () => {
    const legacy = 'Entre as medidas que integram esse cenário, há treinamento contínuo.';
    expect(annex13ControlsNarrative({ adms: [{ medName: 'Treinamento' }] }, legacy).startsWith(legacy)).toBe(true);
    const prose = 'Inspeção. Controle operacional explicado pelo profissional.';
    expect(annex13ScenarioParts(prose)).toEqual({ activity: prose, controls: '' });
  });
});
