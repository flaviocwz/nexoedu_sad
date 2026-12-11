import {criteria,rank,resources,source,summarize} from './domain'
import type {Filters,Row,Weights} from './domain'
import type {Scenario} from './analysis-context'

type CsvCell = string|number|null

export const scopeName = (filters:Filters)=>[filters.city,filters.uf,filters.region].filter(Boolean).join(' · ') || 'Brasil'

export function csvText(headers:string[], rows:CsvCell[][]) {
  return [headers,...rows].map(row=>row.map(value=>'"'+String(value??'N/D').replaceAll('"','""')+'"').join(';')).join('\r\n')
}

export function downloadCsv(name:string, content:string) {
  const url=URL.createObjectURL(new Blob(['\uFEFF'+content],{type:'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url
  link.download=name+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}

const metadataHeaders=['Fonte','Natureza','Ano','Recorte','Nível do recorte']
const metadata=(filters:Filters,level=filters.level||'Todos os níveis')=>[source,'Dados simulados · cobertura parcial',filters.year,scopeName(filters),level]

export function indicatorCsv(rows:Row[],filters:Filters) {
  return csvText([...metadataHeaders,'Instituição','Região','UF','Município','Nível','Curso','Rede','Modalidade','Matrículas','Evasão (%)','Retenção (%)','Desempenho (%)',...resources],
    rows.map(row=>{
      const m=summarize([row])
      return [...metadata(filters),row.institution,row.region,row.uf,row.city,row.level,row.course,row.network,row.modality,row.enrolled,m.dropout.value,m.retained.value,m.performance.value,
        ...row.infrastructure.map(value=>value?'Disponível':'Indisponível')]
    }))
}

export function decision(rows:Row[],level:string,weights:Weights) {
  try {return {data:rank(rows.filter(row=>row.level===level),weights),error:''}}
  catch(error){return {data:null,error:(error as Error).message}}
}

export function scenarioReport(rows:Row[],level:string,scenario:Scenario) {
  const a=decision(rows,level,scenario.a)
  const b=decision(rows,level,scenario.b)
  const byA=new Map(a.data?.ordered.map(item=>[item.row.id,item]))
  const byB=new Map(b.data?.ordered.map(item=>[item.row.id,item]))
  const missing=(row:Row,weights:Weights)=>{
    const {dropout,retained,performance}=summarize([row])
    return [dropout,retained,performance].flatMap((indicator,index)=>weights[index]>0 && indicator.value===null?[criteria[index]]:[])
  }
  const entries=rows.filter(row=>row.level===level).map(row=>{
    const resultA=byA.get(row.id)
    const resultB=byB.get(row.id)
    return {row,a:resultA,b:resultB,delta:resultA&&resultB?resultA.position-resultB.position:null,
      missingA:resultA||a.error?[]:missing(row,scenario.a),missingB:resultB||b.error?[]:missing(row,scenario.b)}
  }).sort((x,y)=>(x.a?.position??Infinity)-(y.a?.position??Infinity) || (x.b?.position??Infinity)-(y.b?.position??Infinity) || x.row.id.localeCompare(y.row.id))
  return {a,b,entries}
}

export function scenarioCsv(report:ReturnType<typeof scenarioReport>,filters:Filters,level:string,scenario:Scenario) {
  const headers=[...metadataHeaders,'Instituição','UF','Município',...(['A','B'].flatMap(key=>[
    ...criteria.map(name=>'Peso '+key+' · '+name),'Posição '+key,'Pontuação '+key,
    ...criteria.map(name=>'Contribuição '+key+' · '+name),'Motivo da exclusão '+key,
  ])),'Variação de posição']
  return csvText(headers,report.entries.map(({row,a,b,missingA,missingB,delta})=>[
    ...metadata(filters,level),row.institution,row.uf,row.city,
    ...scenario.a,a?.position??null,a?.score??null,...(a?.contributions??[null,null,null]),missingA.join(', '),
    ...scenario.b,b?.position??null,b?.score??null,...(b?.contributions??[null,null,null]),missingB.join(', '),
    delta,
  ]))
}
