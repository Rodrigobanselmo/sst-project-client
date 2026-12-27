import {Link,Stack,Typography} from '@mui/material';
import {SILICA_NORMALIZATION,SILICA_SOURCES,silicaFraction} from 'core/utils/silica-normalized-conclusion';
export function SilicaNormalizationInfo({risk}:any){
 const respirable=silicaFraction(risk)==='RESPIRABLE';
 return <Stack spacing={4} sx={{p:8,border:1,borderColor:'divider',borderRadius:'16px',my:6}}>
  <Typography color="text.primary" sx={{fontWeight:400}}>Sílica livre cristalizada — {respirable?'poeira respirável':'poeira total'} — referencial: 100% do LT</Typography>
  <Typography color="text.primary" variant="body2">{SILICA_NORMALIZATION}</Typography>
  <Typography color="text.primary" variant="body2">{respirable?'NR-15: LT = 8 ÷ (% de quartzo + 2), em mg/m³. Concentração e teor de quartzo devem corresponder à porção respirável.':'NR-15: LT = 24 ÷ (% de quartzo + 3), em mg/m³, para poeira total.'} Calcule C/LT × 100 para cada amostra antes de informar o percentual. Mantenha a concentração original, o teor de quartzo e o LT calculado no laudo ou na memória de cálculo.</Typography>
  <Typography color="text.primary" variant="body2">O guia da Fundacentro (2018) apresenta razões concentração/valor de referência para misturas. A expressão percentual aplicada à sílica é a convenção matemática adotada aqui; não é uma recomendação específica de 100% para sílica contida no guia. A normalização não substitui a estratégia de amostragem nem a análise estatística.</Typography>
  {SILICA_SOURCES.map(s=><Link key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" variant="body2">{s.label}</Link>)}
 </Stack>;
}
