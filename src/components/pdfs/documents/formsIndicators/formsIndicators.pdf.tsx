import React from 'react';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

import { FormChartDistributionPdf } from 'components/pdfs/shared/FormChartDistributionPdf';

import type {
  IndicatorRowPdf,
  IndicatorsPdfDataset,
} from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/buildIndicatorsPdfDataset';
import {
  INDICATOR_PERCENT_SCALE_MARKS,
  INDICATOR_QUALITY_LEGEND_ITEMS,
  getIndicatorColorFromScore,
} from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/form-indicator-quality.util';

export type PdfFormIndicatorsProps = {
  data: IndicatorsPdfDataset;
  meta: {
    formName: string;
    applicationName: string;
    issuedAt: string;
  };
};

function IndicatorsInterpretationLegendPdf() {
  return (
    <View style={s.legendBox}>
      <Text style={s.legendTitle}>Interpretação do indicador de qualidade</Text>
      <Text style={s.legendBody}>
        O percentual exibido representa a qualidade do indicador com base nas
        respostas. Percentuais menores indicam condição mais crítica;
        percentuais maiores, condição mais favorável.
      </Text>
      <Text style={s.legendNote}>
        Quanto maior o percentual, mais favorável é o resultado do indicador.
      </Text>
      {INDICATOR_QUALITY_LEGEND_ITEMS.map((item) => (
        <View key={item.name} style={s.legendRow}>
          <View style={[s.legendSwatch, { backgroundColor: item.color }]} />
          <View style={s.legendTextCol}>
            <Text style={s.legendName}>{item.name}</Text>
            <Text style={s.legendRange}>{item.rangeLabel}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function IndicatorBarTrackWithScale({
  percentage,
  score,
}: {
  percentage: number;
  score: number;
}) {
  return (
    <View style={s.barScaleWrap}>
      <View style={s.barTrack}>
        <View
          style={[
            s.barFill,
            {
              width: `${percentage}%`,
              backgroundColor: getIndicatorColorFromScore(score),
            },
          ]}
        />
      </View>
      <View style={s.scaleTicksRow}>
        {INDICATOR_PERCENT_SCALE_MARKS.map((m) => (
          <View key={m} style={s.scaleTick} />
        ))}
      </View>
      <View style={s.scaleLabelsRow}>
        {INDICATOR_PERCENT_SCALE_MARKS.map((m) => (
          <Text key={m} style={s.scaleLabel}>
            {m}
          </Text>
        ))}
      </View>
    </View>
  );
}

function IndicatorRows({
  indicators,
  groupingActive,
  keyPrefix,
}: {
  indicators: IndicatorRowPdf[];
  groupingActive: boolean;
  keyPrefix: string;
}) {
  return (
    <>
      {indicators.map((ind) => (
        <View
          key={`${keyPrefix}-${ind.participantGroupId}`}
          style={s.indicatorRow}
        >
          <View style={s.indicatorHeader}>
            <Text style={s.indicatorName}>
              {groupingActive
                ? ind.participantGroupName
                : 'Indicador consolidado'}
            </Text>
            <Text style={s.indicatorPct}>
              {ind.shouldHideData
                ? '🔒'
                : ind.hasValidAnswers
                  ? `${ind.percentage}%`
                  : '—'}
            </Text>
          </View>
          {groupingActive ? (
            <Text style={s.scoreLine}>
              Participantes no grupo: {ind.participantCount}
            </Text>
          ) : null}
          {ind.shouldHideData ? (
            <Text style={s.scoreLine}>
              {ind.privacyMessage ?? 'Dados protegidos: este recorte não atende aos critérios de privacidade.'}
            </Text>
          ) : !ind.hasValidAnswers ? (
            <Text style={s.scoreLine}>Sem respostas válidas</Text>
          ) : (
            <>
              <Text style={s.scoreLine}>Score: {ind.score.toFixed(3)}</Text>
              <IndicatorBarTrackWithScale
                percentage={ind.percentage}
                score={ind.score}
              />
            </>
          )}
        </View>
      ))}
    </>
  );
}

type PdfNarrativeLine = {
  text: string;
  kind: 'heading' | 'body';
};

function markdownToPdfLines(markdown: string): PdfNarrativeLine[] {
  return markdown
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const isHeading = /^#{1,6}\s/.test(line);
      const text = line
        .replace(/^#{1,6}\s*/g, '')
        .replace(/^[-*]\s+/g, '• ')
        .replace(/^\d+\.\s+/g, '• ')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/__(.*?)__/g, '$1')
        .replace(/`([^`]+)`/g, '$1');

      return {
        text,
        kind: isHeading ? 'heading' : 'body',
      };
    });
}

const s = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 40,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  issuedAt: {
    fontSize: 9,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  groupingBanner: {
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 8,
    padding: 8,
    backgroundColor: '#e8f4fc',
    border: '1 solid #90caf9',
    borderRadius: 4,
  },
  displayModeBanner: {
    fontSize: 9,
    textAlign: 'center',
    marginBottom: 16,
    padding: 6,
    backgroundColor: '#f5f5f5',
    border: '1 solid #e0e0e0',
    borderRadius: 4,
    color: '#424242',
  },
  groupSection: {
    marginBottom: 18,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: 700,
    backgroundColor: '#f0f0f0',
    padding: 6,
    marginBottom: 8,
  },
  questionBlock: {
    marginBottom: 12,
    marginLeft: 4,
    paddingLeft: 8,
    borderLeft: '2 solid #bdbdbd',
  },
  questionTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#333',
    marginBottom: 6,
  },
  subsectionLabel: {
    fontSize: 9,
    color: '#666',
    marginBottom: 4,
  },
  indicatorRow: {
    marginBottom: 10,
  },
  indicatorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  indicatorName: {
    fontSize: 10,
    color: '#222',
  },
  indicatorPct: {
    fontSize: 10,
    fontWeight: 700,
    color: '#222',
  },
  scoreLine: {
    fontSize: 8,
    color: '#666',
    marginBottom: 4,
  },
  barScaleWrap: {
    width: '100%',
  },
  barTrack: {
    height: 8,
    border: '1 solid #ccc',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
  },
  scaleTicksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 2,
    paddingHorizontal: 0,
  },
  scaleTick: {
    width: 1,
    height: 5,
    backgroundColor: '#888888',
    opacity: 0.85,
  },
  scaleLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 2,
  },
  scaleLabel: {
    fontSize: 6,
    color: '#666666',
  },
  legendBox: {
    marginBottom: 14,
    padding: 8,
    border: '1 solid #e0e0e0',
    borderRadius: 4,
    backgroundColor: '#fafafa',
  },
  legendTitle: {
    fontSize: 9,
    fontWeight: 700,
    color: '#222222',
    marginBottom: 6,
  },
  legendBody: {
    fontSize: 8,
    color: '#555555',
    lineHeight: 1.35,
    marginBottom: 4,
  },
  legendNote: {
    fontSize: 7,
    color: '#666666',
    lineHeight: 1.35,
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginRight: 6,
    marginTop: 1,
    border: '1 solid #dddddd',
  },
  legendTextCol: {
    flex: 1,
  },
  legendName: {
    fontSize: 8,
    fontWeight: 700,
    color: '#222222',
  },
  legendRange: {
    fontSize: 7,
    color: '#666666',
    marginTop: 1,
  },
  empty: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 24,
  },
  narrativeSection: {
    marginBottom: 14,
    padding: 8,
    border: '1 solid #d8d8d8',
    borderRadius: 4,
    backgroundColor: '#fcfcfc',
  },
  narrativeTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#222',
    marginBottom: 6,
  },
  narrativeLine: {
    fontSize: 8,
    color: '#333',
    lineHeight: 1.35,
    marginBottom: 3,
  },
  narrativeHeadingLine: {
    fontSize: 9,
    fontWeight: 700,
    color: '#111',
    lineHeight: 1.35,
    marginTop: 4,
    marginBottom: 2,
  },
  executiveSection: {
    marginBottom: 14,
    padding: 8,
    border: '1 solid #e0e0e0',
    borderRadius: 4,
    backgroundColor: '#fafafa',
  },
  executiveTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: '#222',
    marginBottom: 4,
  },
  executiveBody: {
    fontSize: 8,
    color: '#555',
    lineHeight: 1.4,
    marginBottom: 8,
  },
  executiveSummaryLine: {
    fontSize: 8,
    color: '#444',
    marginBottom: 2,
  },
});

export default function PdfFormIndicators({
  data,
  meta,
}: PdfFormIndicatorsProps) {
  const groupingLabel =
    data.grouping.active === true
      ? `Agrupamento por identificação: ${data.grouping.questionLabel}`
      : 'Sem agrupamento — indicadores consolidados por grupo do formulário';

  const displayModeLabel = data.showOnlyGroupIndicators
    ? 'Exibição: apenas indicadores por categoria (sem perguntas individuais)'
    : 'Exibição: indicadores por categoria e por pergunta';

  const groupingActive = data.grouping.active;
  const narrativeLines = data.narrativeDiagnosticMarkdown
    ? markdownToPdfLines(data.narrativeDiagnosticMarkdown)
    : [];

  return (
    <Document>
      <Page size="A4" style={s.page} wrap>
        <Text style={s.title}>Relatório de Indicadores</Text>
        <Text style={s.subtitle}>Formulário: {meta.formName}</Text>
        <Text style={s.subtitle}>Aplicação: {meta.applicationName}</Text>
        <Text style={s.issuedAt}>Emitido em: {meta.issuedAt}</Text>
        <Text style={s.groupingBanner}>{groupingLabel}</Text>
        <Text style={s.displayModeBanner}>{displayModeLabel}</Text>

        <View style={s.executiveSection}>
          <Text style={s.executiveTitle}>
            Distribuição Geral dos Indicadores
          </Text>
          <Text style={s.executiveBody}>
            Distribuição dos indicadores calculados no recorte atual,
            classificados conforme as faixas de qualidade. Não representa média
            geral nem nota única da empresa.
          </Text>
          {data.executiveDistribution.totalIndicators === 0 ? (
            <Text style={s.executiveBody}>
              Nenhum indicador disponível para o recorte atual.
            </Text>
          ) : (
            <>
              <FormChartDistributionPdf
                rows={data.executiveDistribution.rows.map((row) => ({
                  id: row.bandId,
                  label: row.name,
                  count: row.count,
                  percentage: row.percentage,
                  color: row.color,
                }))}
                totalAnswers={data.executiveDistribution.totalIndicators}
                chartType={data.executiveDistributionChartType}
              />
              {data.executiveDistribution.rows.map((row) => (
                <Text key={row.bandId} style={s.executiveSummaryLine}>
                  {row.name} — {row.percentage}% ({row.count}{' '}
                  {row.count === 1 ? 'indicador' : 'indicadores'})
                </Text>
              ))}
            </>
          )}
        </View>

        <IndicatorsInterpretationLegendPdf />
        {narrativeLines.length > 0 ? (
          <View style={s.narrativeSection}>
            <Text style={s.narrativeTitle}>Diagnóstico narrativo com IA</Text>
            {narrativeLines.map((line, index) => (
              <Text
                key={`${index}-${line.text.slice(0, 20)}`}
                style={
                  line.kind === 'heading'
                    ? s.narrativeHeadingLine
                    : s.narrativeLine
                }
              >
                {line.text}
              </Text>
            ))}
          </View>
        ) : null}

        {data.formGroups.length === 0 ? (
          <Text style={s.empty}>
            Não há grupos de perguntas com opções para exibir indicadores nesta
            aplicação.
          </Text>
        ) : (
          data.formGroups.map((group) => (
            <View
              key={group.groupId}
              style={[
                s.groupSection,
                ...(group.depth ? [{ marginLeft: 16 }] : []),
              ]}
            >
              {!group.hideGroup && (
                <>
                  <Text style={s.groupTitle}>{group.groupName}</Text>
                  <IndicatorRows
                    indicators={group.indicators}
                    groupingActive={groupingActive}
                    keyPrefix={`g-${group.groupId}`}
                  />
                </>
              )}

              {!data.showOnlyGroupIndicators && group.questions?.length ? (
                <>
                  {!group.hideGroup && (
                    <Text style={[s.subsectionLabel, { marginTop: 8 }]}>
                      Por pergunta
                    </Text>
                  )}
                  {group.questions.map((q) => (
                    <View key={q.questionId} style={s.questionBlock}>
                      <Text style={s.questionTitle}>{q.questionLabel}</Text>
                      <IndicatorRows
                        indicators={q.indicators}
                        groupingActive={groupingActive}
                        keyPrefix={`g-${group.groupId}-q-${q.questionId}`}
                      />
                    </View>
                  ))}
                </>
              ) : null}
            </View>
          ))
        )}
      </Page>
    </Document>
  );
}
