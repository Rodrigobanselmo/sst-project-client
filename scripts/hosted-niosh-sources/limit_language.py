# Reviewed NPG limit qualifiers. Scientific symbols and numeric values remain unchanged.
import re
PHRASES={
'The REL applies to all vanadium compounds except Vanadium metal and Vanadium carbide (see Ferrovanadium dust).':'O REL aplica-se a todos os compostos de vanádio, exceto vanádio metálico e carbeto de vanádio (consultar poeira de ferrovanádio).',
'REL for exposure to waste anesthetic gas.':'REL para exposição a gases anestésicos residuais.',
'Should be handled in the workplace as an extremely toxic substance.':'Deve ser manuseado no ambiente de trabalho como uma substância extremamente tóxica.',
'Precautions should be taken to avoid concurrent exposure to ethylene dibromide.':'Devem ser tomadas precauções para evitar a exposição simultânea ao dibrometo de etileno.',
'Carbon black in presence of polycyclic aromatic hydrocarbons (PAHs)':'Negro de fumo na presença de hidrocarbonetos aromáticos policíclicos (PAHs)',
'TWA over the time exposed':'TWA durante o período de exposição',
'Minimize occupational exposure (especially skin exposures)':'Minimizar a exposição ocupacional (especialmente a exposição cutânea)',
'Minimize workplace exposure concentrations.':'Minimizar as concentrações de exposição no ambiente de trabalho.',
'Use encapsulated form.':'Utilizar a forma encapsulada.',
'Handle with care in the workplace.':'Manusear com cuidado no ambiente de trabalho.',
'Handle with caution in the workplace.':'Manusear com cautela no ambiente de trabalho.',
'Since metabolized to β-Naphthylamine.':'Pois é metabolizado a β-naftilamina.',
'for 5 minutes in any 3-hour period':'por 5 minutos em qualquer período de 3 horas',
'with a maximum peak of':'com pico máximo de',
'maximum peak in any':'pico máximo em qualquer período de',
'maximum peak':'pico máximo',
'The REL also applies to':'O REL também se aplica a',
'The PEL also applies to':'O PEL também se aplica a',
'other inorganic, solid fluorides':'outros fluoretos inorgânicos sólidos',
'other inorganic tin compounds':'outros compostos inorgânicos de estanho',
'other insoluble molybdenum compounds':'outros compostos insolúveis de molibdênio',
'other insoluble tungsten compounds':'outros compostos insolúveis de tungstênio',
'other soluble barium compounds':'outros compostos solúveis de bário',
'other lead compounds':'outros compostos de chumbo','other tellurium compounds':'outros compostos de telúrio',
'other selenium compounds':'outros compostos de selênio','other indium compounds':'outros compostos de índio',
'other antimony compounds':'outros compostos de antimônio','other hafnium compounds':'outros compostos de háfnio',
'other copper compounds':'outros compostos de cobre','other yttrium compounds':'outros compostos de ítrio',
'other cyanides':'outros cianetos','other PCBs':'outros PCBs',
'insoluble chromium salts':'sais insolúveis de cromo','Hydrogen cyanide':'cianeto de hidrogênio',
'Tellurium hexafluoride':'hexafluoreto de telúrio','Selenium hexafluoride':'hexafluoreto de selênio',
'Bismuth telluride':'telureto de bismuto','Barium sulfate':'sulfato de bário',
'Vanadium metal':'vanádio metálico','Vanadium carbide':'carbeto de vanádio','Copper fume':'fumos de cobre',
'copper fume':'fumos de cobre','tin oxides':'óxidos de estanho',
'cyclohexane-extractable fraction':'fração extraível em ciclo-hexano','benzene-soluble fraction':'fração solúvel em benzeno',
'all isomers':'todos os isômeros','Mineral Dusts':'poeiras minerais','Aldehydes':'aldeídos','Chloroethanes':'cloroetanos',
'NIAX® Catalyst ESN':'catalisador NIAX® ESN',
'See Appendix':'Consultar Apêndice','see Appendix':'consultar Apêndice','Appendix':'Apêndice',
'[*Note:':'[*Nota:','Dust:':'Poeira:','Fume:':'Fumos:','Vapor:':'Vapor:',
}
WORDS={'none':'não estabelecido na ficha','skin':'pele','resp':'respirável','as':'como','soluble':'solúvel','insoluble':'insolúvel','fume':'fumos','dust':'poeira','except':'exceto','and':'e','use':'utilizar','See':'Consultar','see':'consultar','minute':'minutos','minutes':'minutos','hour':'horas','hours':'horas','hr':'horas','min/day':'min/dia','Excursion':'excursão'}
def translate(raw):
 text=raw
 protected={}
 for index,(a,b) in enumerate(sorted(PHRASES.items(),key=lambda x:-len(x[0]))):
  token=f'__NIOSH_TOKEN_{index}__';protected[token]=b;text=text.replace(a,token)
 for a,b in WORDS.items():text=re.sub(r'(?<![A-Za-z])'+re.escape(a)+r'(?![A-Za-z])',lambda m:b,text)
 text=re.sub(r'\bCa\b','Ca (potencial carcinógeno ocupacional)',text)
 for token,value in protected.items():text=text.replace(token,value)
 assert re.findall(r'\d+(?:[.,]\d+)?',raw)==re.findall(r'\d+(?:[.,]\d+)?',text),'Limit numeric value changed'
 return text
