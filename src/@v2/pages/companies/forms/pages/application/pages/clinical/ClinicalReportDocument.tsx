import React from 'react';
import { Document, Page, Text, View, Svg, Line, Polygon, Circle, Text as PdfText, StyleSheet } from '@react-pdf/renderer';
import type { ClinicalDashboard, clinicalView } from './clinical-model';
import { getIndicatorColorFromScore } from '../view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/form-indicator-quality.util';
import { resolveOccupationalRiskLevel, OCCUPATIONAL_RISK_LEVEL_NAMES } from 'core/utils/helpers/occupational-risk-level.util';

import { stripHtmlForDisplay } from '../view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';

type ReportView = ReturnType<typeof clinicalView>;
type Point = ReportView['dimensions'][number];
const clean = (text: unknown) => stripHtmlForDisplay(String(text ?? ''));
const name = (text: string) => text.replace(/^(?:Escala|Dimensão)\s*[—–-]\s*/i, '');
const s = StyleSheet.create({
  page:{paddingTop:32,paddingHorizontal:32,paddingBottom:48,fontFamily:'Helvetica',fontSize:9,color:'#243247'},
  title:{fontSize:20,fontFamily:'Helvetica-Bold',marginBottom:6},
  subtitle:{fontSize:10,color:'#58677a',marginBottom:5},
  heading:{fontSize:13,fontFamily:'Helvetica-Bold',marginTop:14,marginBottom:8},
  group:{fontSize:10,fontFamily:'Helvetica-Bold',marginTop:10,marginBottom:5},
  note:{padding:10,backgroundColor:'#fff9df',borderRadius:8,fontSize:8,marginVertical:10},
  summary:{padding:14,backgroundColor:'#f3f6fa',borderRadius:10,marginVertical:12},
  row:{flexDirection:'row',paddingVertical:5,paddingHorizontal:5},
  head:{flexDirection:'row',paddingVertical:7,paddingHorizontal:5,borderBottomWidth:2,borderBottomColor:'#243247',fontFamily:'Helvetica-Bold'},
  score:{flexDirection:'row',alignItems:'center',width:'40%'},
  track:{height:7,backgroundColor:'#dce2ea',borderRadius:5,flex:1,overflow:'hidden'},
  legend:{flexDirection:'row',flexWrap:'wrap',marginTop:10},
  axis:{width:'50%',fontSize:8,paddingRight:10,marginBottom:5},
});

function Score({point,wide=false}:{point:Pick<Point,'score'|'percentage'|'hasValidAnswers'>;wide?:boolean}) {
  return <View style={[s.score,wide?{width:'100%'}:{}]}><Text style={{width:70,fontSize:8}}>{point.hasValidAnswers?`${point.percentage}% · ${point.score.toFixed(3)}`:'Sem score'}</Text><View style={s.track}>{point.hasValidAnswers&&<View style={{height:'100%',width:`${Math.max(0,Math.min(100,point.percentage))}%`,backgroundColor:getIndicatorColorFromScore(point.score)}}/>}</View></View>;
}

function Radar({points}:{points:Point[]}) {
  const center=210,radius=165;
  const xy=(index:number,value:number)=>{const angle=2*Math.PI*index/points.length-Math.PI/2;return [center+Math.cos(angle)*radius*value/100,center+Math.sin(angle)*radius*value/100];};
  const polygon=(value:number)=>points.map((_,i)=>xy(i,value).join(',')).join(' ');
  const complete=points.every(p=>p.hasValidAnswers);
  return <Svg width="100%" height={365} viewBox="0 0 420 420">
    {[25,50,75,100].map(value=><Polygon key={value} points={polygon(value)} fill="none" stroke="#d5dde7" strokeWidth={0.8}/>)}
    {points.map((point,i)=>{const [x,y]=xy(i,100),[lx,ly]=xy(i,112);return <React.Fragment key={point.id}><Line x1={center} y1={center} x2={x} y2={y} stroke="#d5dde7" strokeWidth={0.7}/><PdfText x={lx} y={ly+3} textAnchor="middle" style={{fontSize:10,fill:'#243247'}}>{i+1}</PdfText></React.Fragment>;})}
    {[25,50,75,100].map(value=><PdfText key={value} x={center+4} y={center-radius*value/100-3} style={{fontSize:7,fill:'#637084'}}>{value}%</PdfText>)}
    {complete&&<Polygon points={points.map((p,i)=>xy(i,p.percentage).join(',')).join(' ')} fill="#e4eef9" fillOpacity={0.65} stroke="none"/>}
    {points.map((point,i)=>{const next=points[(i+1)%points.length];if(!point.hasValidAnswers||!next.hasValidAnswers)return null;const [x1,y1]=xy(i,point.percentage),[x2,y2]=xy((i+1)%points.length,next.percentage);return <Line key={point.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3575aa" strokeWidth={2}/>;})}
    {points.map((point,i)=>{if(!point.hasValidAnswers)return null;const [cx,cy]=xy(i,point.percentage);return <Circle key={point.id} cx={cx} cy={cy} r={3} fill={getIndicatorColorFromScore(point.score)} stroke="#ffffff" strokeWidth={1}/>;})}
  </Svg>;
}

export function ClinicalReportDocument({data,view}:{data:ClinicalDashboard;view:ReportView}) {
  const footer=()=> <><Text fixed style={{position:'absolute',bottom:20,left:32,right:90,fontSize:7,color:'#637084'}}>Confidencial · {data.employee.name}</Text><Text fixed style={{position:'absolute',bottom:20,right:32,width:60,fontSize:7,textAlign:'right',color:'#637084'}} render={({pageNumber,totalPages})=>`${pageNumber} / ${totalPages}`}/></>;
  const header=(title:string)=><><Text style={s.title}>{title}</Text><Text style={s.subtitle}>{data.employee.name}</Text></>;
  const council=data.professional?.councils.find(c=>c.councilType==='CRM');
  const answers=data.groups.flatMap(g=>g.questions);
  const population=data.groups.filter(g=>g.identifier).flatMap(g=>g.questions);
  const populationIds=new Set(population.map(q=>q.id));
  const sections=[{title:'Levantamento populacional',questions:population},{title:'Perguntas psicossociais',questions:answers.filter(q=>!populationIds.has(q.id))}];
  return <Document title={`Relatório individual - ${data.employee.name}`} author={data.professional?.name??'SimpleSST'}>
    <Page size="A4" style={s.page}>{footer()}{header('Painel individual')}
      <Text style={s.subtitle}>{data.application.name}</Text><Text style={s.subtitle}>{data.application.form.name}</Text>
      <View style={{marginTop:10}}><Text>Envio válido: {new Date(data.submission.created_at).toLocaleString('pt-BR')}</Text><Text>Emissão: {new Date(data.generatedAt).toLocaleString('pt-BR')}</Text><Text>Profissional: {data.professional?.name??'Profissional autorizado'}{council?` · CRM-${council.councilUF} ${council.councilId}`:''}</Text></View>
      <View style={s.note}><Text>Informações individuais sob sigilo profissional. Consulta e exportação registradas. Documento de apoio à avaliação do médico do trabalho; não constitui diagnóstico. O resultado individual não altera o inventário coletivo.</Text></View>
      <View style={s.summary}><Text style={{fontSize:11,fontFamily:'Helvetica-Bold',marginBottom:8}}>Score geral individual</Text><View style={{flexDirection:'row'}}><Score point={data.overall} wide/></View><Text style={{fontSize:8,marginTop:8}}>{data.overall.answeredItems} itens pontuados. Quanto menor o score, mais desfavoráveis são as respostas. Itens ausentes ou não pontuáveis não são tratados como zero.</Text></View>
      <Text style={s.heading}>Interpretação da qualidade</Text>
      <View style={{flexDirection:'row',marginBottom:6}}>{['#f44336','#e87926','#ddc900','#8db93e','#229a65'].map(color=><View key={color} style={{height:9,flex:1,backgroundColor:color}}/>)}</View>
      <View style={{flexDirection:'row',justifyContent:'space-between',fontSize:8}}><Text>0% · Mais crítico</Text><Text>100% · Mais favorável</Text></View>
      <Text style={[s.subtitle,{fontSize:8,marginTop:12}]}>0–19% Muito negativo · 20–39% Negativo · 40–59% Neutro · 60–79% Positivo · 80–100% Muito positivo.</Text>
      <Text style={s.heading}>Conteúdo do relatório</Text><Text>Indicadores por escalas e dimensões · Análise de riscos · Respostas do participante · Radares individuais</Text>
      <Text style={{fontSize:7,color:'#637084',marginTop:18}}>Referência do envio: {data.submission.id}</Text>
    </Page>
    <Page size="A4" style={s.page}>{footer()}{header('Indicadores individuais')}
      <View fixed style={s.head}><Text style={{width:'60%'}}>Escala / dimensão</Text><Text style={{width:'40%'}}>Score</Text></View>
      {[{title:'Escalas',points:view.scales},{title:'Dimensões',points:view.dimensions}].map(group=><View key={group.title}><Text style={s.group} minPresenceAhead={30}>{group.title}</Text>{group.points.map(point=><View key={point.id} style={s.row} wrap={false}><Text style={{width:'60%',paddingLeft:10,paddingRight:12}}>{name(point.name)}</Text><Score point={point}/></View>)}{!group.points.length&&<Text style={s.subtitle}>Sem indicadores disponíveis.</Text>}</View>)}
    </Page>
    <Page size="A4" style={s.page}>{footer()}{header('Análise individual de riscos')}
      <Text style={s.subtitle}>Severidade do cadastro ocupacional e probabilidade calculada pelas respostas deste envio.</Text>
      <View fixed style={s.head}><Text style={{width:'49%'}}>Fator de risco</Text><Text style={{width:'12%'}}>Severidade</Text><Text style={{width:'15%'}}>Probabilidade</Text><Text style={{width:'24%'}}>Nível</Text></View>
      {data.risks.map(r=>{const level=resolveOccupationalRiskLevel(r.severity,r.probability);return <View key={r.id} style={s.row} wrap={false}><Text style={{width:'49%',paddingRight:12}}>{clean(r.name)}</Text><Text style={{width:'12%'}}>{r.severity??'—'}</Text><Text style={{width:'15%'}}>{r.probability}</Text><Text style={{width:'24%',fontFamily:'Helvetica-Bold'}}>{level?OCCUPATIONAL_RISK_LEVEL_NAMES[level]:'Não calculável'}</Text></View>;})}
      {!data.risks.length&&<Text style={s.subtitle}>Não há fatores vinculados a respostas pontuáveis neste envio.</Text>}
    </Page>
    <Page size="A4" style={s.page}>{footer()}{header('Respostas do participante')}
      <View fixed style={s.head}><Text style={{width:'7%'}}>Nº</Text><Text style={{width:'70%'}}>Pergunta</Text><Text style={{width:'23%'}}>Resposta</Text></View>
      {sections.filter(section=>section.questions.length).map(section=><View key={section.title}><Text style={s.group} minPresenceAhead={36}>{section.title}</Text>{section.questions.map(q=><View key={q.id} style={[s.row,{borderBottomWidth:0.4,borderBottomColor:'#e5e9ef'}]} wrap={false}><Text style={{width:'7%',color:'#637084'}}>{answers.indexOf(q)+1}</Text><Text style={{width:'70%',paddingRight:14}}>{clean(q.details.text)}</Text><Text style={{width:'23%'}}>{q.answers.flatMap((a:any)=>[a.value,...a.selectedOptionsIds.map((id:string)=>q.options.find((o:any)=>o.id===id)?.text)]).filter(Boolean).map(clean).join('; ')||'Sem resposta'}</Text></View>)}</View>)}
    </Page>
    {[{title:'Radar individual por escalas',points:view.scales},{title:'Radar individual por dimensões',points:view.dimensions}].map(group=><Page key={group.title} size="A4" style={s.page}>{footer()}{header(group.title)}<Text style={s.subtitle}>Quanto mais próximo de 100%, mais favorável o resultado. Dados ausentes não são zero.</Text>
      {group.points.filter(p=>p.hasValidAnswers).length>=3?<><Radar points={group.points}/><Text style={s.group}>Legenda dos eixos</Text><View style={s.legend}>{group.points.map((point,index)=><Text key={point.id} style={s.axis}>{index+1}. {name(point.name)} · {point.hasValidAnswers?`${point.percentage}%`:'Sem score'}</Text>)}</View></>:<Text style={s.note}>São necessários pelo menos três indicadores válidos para gerar este radar.</Text>}
    </Page>)}
  </Document>;
}
