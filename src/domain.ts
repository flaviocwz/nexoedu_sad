export const levels = ['Básico', 'Técnico', 'Superior'] as const
export type Level = typeof levels[number]
export const years = [2022, 2023, 2024, 2025, 2026]
export const places = [
  ['Norte','PA','Belém','Santarém'], ['Norte','AM','Manaus','Parintins'],
  ['Nordeste','SE','Aracaju','Itabaiana'], ['Nordeste','BA','Salvador','Feira de Santana'],
  ['Nordeste','PE','Recife','Caruaru'], ['Centro-Oeste','GO','Goiânia','Anápolis'],
  ['Centro-Oeste','MT','Cuiabá','Rondonópolis'], ['Sudeste','SP','São Paulo','Campinas'],
  ['Sudeste','MG','Belo Horizonte','Uberlândia'], ['Sudeste','RJ','Rio de Janeiro','Niterói'],
  ['Sul','PR','Curitiba','Londrina'], ['Sul','RS','Porto Alegre','Pelotas']
]
export const regions = [...new Set(places.map(p => p[0]))]
export const resources = ['Acessibilidade','Conectividade','Laboratórios','Bibliotecas']
export const source = 'Base sintética NexoEdu · v1.0'
export type Filters = {year:number; region:string; uf:string; city:string; level:string}
export const defaults: Filters = {year:2026, region:'',uf:'',city:'',level:''}
export type Row = {
  id:string; year:number; level:Level; region:string; uf:string; city:string;
  institution:string; course:string; modality:string; network:string; enrolled:number;
  dropout:number|null; retained:number|null; performance:number|null; infrastructure:boolean[]; age:number[];
}
const networks = ['Municipal','Estadual','Federal','Privada']
const courses = [['Ensino Fundamental','Ensino Médio'],['Técnico em Informática','Técnico em Gestão'],['Licenciatura em Educação','Bacharelado em Administração']]
export const observations: Row[] = places.flatMap(([region,uf,...cities],s) =>
  cities.flatMap((city,c) => levels.flatMap((level,l) => [0,1].flatMap(u =>
    years.map((year,y) => {
      const id = uf + '-' + c + l + u
      const seed = s * 13 + c * 7 + l * 11 + u * 17
      const enrolled = [890,286,475][l] + (seed * 43 % 405) + y * (13 + seed % 26)
      const rate = 3.6 + (seed * 19 % 125) / 10 + (4-y) * .52 + (s < 2 ? 3.7 : 0) + (y===4 && seed%11===0 ? 4.3 : 0)
      const age = [Math.floor(enrolled * [0.57,0.04,0.01][l]),Math.floor(enrolled * [0.38,0.41,0.08][l]),Math.floor(enrolled * [0.04,0.34,0.66][l])]
      return {id,year,level,region,uf,city,institution:`${['Escola Horizonte','Instituto Veredas','Faculdade Ipê'][l]} ${u ? 'do Vale' : 'do Parque'} · ${city}`,
        course:courses[l][u],modality:l && (seed%4===0) ? 'Híbrida' : 'Presencial',network:networks[seed%4],enrolled,
        dropout:Math.round(enrolled*rate/100),retained:Math.round(enrolled*(6 + seed*3%22)/100),
        performance:seed%23===0 ? null : 52 + (seed*7+y*2)%40,
        infrastructure:resources.map((_,i)=>(seed*7+i*17+y*3)%100 < [79,88,72,76][i]), age:[...age,enrolled-age.reduce((a,b)=>a+b,0)]}
    })))))
export const localRepository = {
  read: (f:Filters) => observations.filter(r => r.year===f.year && (!f.region || r.region===f.region) && (!f.uf || r.uf===f.uf) && (!f.city || r.city===f.city) && (!f.level || r.level===f.level))
}
export const percentage = (n:number,d:number) => d>0 ? 100*n/d : null
export function summarize(rows:Row[]) {
  const rate = (key:'dropout'|'retained'|'performance') => {
    const eligible = rows.filter(r=>r[key]!==null)
    return {coverage:eligible.length, value:percentage(eligible.reduce((s,r)=>s+(r[key]??0)*(key==='performance'?r.enrolled/100:1),0),eligible.reduce((s,r)=>s+r.enrolled,0))}
  }
  return {enrolled:rows.reduce((s,r)=>s+r.enrolled,0),units:rows.length, dropout:rate('dropout'),retained:rate('retained'),
    performance:new Set(rows.map(r=>r.level)).size===1 ? rate('performance') : {coverage:0,value:null},
    infrastructure:resources.map((_,i)=>percentage(rows.filter(r=>r.infrastructure[i]).length, rows.length))}
}
export function validate(rows:Row[]) {
  const seen = new Set<string>()
  return rows.every(r=>{
    const key = r.id+':'+r.year
    if (seen.has(key) || !places.some(([region,uf,...cities])=>region===r.region && uf===r.uf && cities.includes(r.city))) return false
    seen.add(key)
    return years.includes(r.year) && levels.includes(r.level) && Number.isInteger(r.enrolled) && r.enrolled>=0 &&
      [r.dropout,r.retained].every(v=>v===null || (Number.isInteger(v) && v>=0 && v<=r.enrolled)) &&
      (r.performance===null || (r.performance>=0 && r.performance<=100)) &&
      r.age.every(n=>Number.isInteger(n)&&n>=0) && r.age.reduce((a,b)=>a+b,0)===r.enrolled && r.infrastructure.length===resources.length
  })
}
export const criteria = ['Evasão','Retenção','Baixo desempenho']
export type Weights = [number,number,number]
export const defaultWeights: Weights = [50,30,20]
export function priority(values:(number|null)[], weights:Weights) {
  const sum = weights.reduce((a,b)=>a+b,0)
  if (weights.some(w=>!Number.isFinite(w)||w<0) || sum<=0) throw new Error('Informe pelo menos um peso positivo.')
  if (weights.some((w,i)=>w>0 && (values[i]==null || !Number.isFinite(values[i]) || values[i]!<0 || values[i]!>100))) return null
  const contributions = weights.map((w,i)=>w*(values[i]??0)/sum)
  return {score:contributions.reduce((a,b)=>a+b,0),contributions}
}
export function rank(rows:Row[], weights:Weights) {
  priority([0,0,0],weights)
  if (new Set(rows.map(r=>r.level)).size>1 || new Set(rows.map(r=>r.year)).size>1) throw new Error('Selecione um único nível e período.')
  const scored = rows.map(row=>{
    const {dropout,retained,performance} = summarize([row])
    return {row,result:priority([dropout.value,retained.value,performance.value===null?null:100-performance.value],weights)}
  })
  const ordered = scored.flatMap(({row,result})=>result?[{row,...result}]:[]).sort((a,b)=>b.score-a.score || a.row.id.localeCompare(b.row.id))
  return {excluded:scored.filter(x=>!x.result).map(x=>x.row),ordered:ordered.map((item,index)=>({...item,position:index+1,tied:ordered.some(other=>other!==item && Math.abs(other.score-item.score)<1e-9)}))}
}
export const initialLimits = {dropout:15, growth:3, retention:20, performance:60}
export function detect(rows:Row[], prior:Row[], limits=initialLimits) {
  const previous = new Map(prior.map(r=>[r.id,r]))
  return rows.flatMap(row=>{
    const current = summarize([row])
    const before = previous.get(row.id)
    const previousRate = before ? summarize([before]).dropout.value : null
    const change = previousRate!==null && current.dropout.value!==null ? current.dropout.value-previousRate : null
    const rules = [
      {name:'Evasão elevada',value:current.dropout.value,limit:limits.dropout,unit:'%',direction:'>',action:'Investigar barreiras à permanência e avaliar apoio estudantil.'},
      {name:'Crescimento da evasão',value:change,limit:limits.growth,unit:'p.p.',direction:'>',action:'Verificar as coortes dos dois anos e investigar mudanças na permanência.'},
      {name:'Retenção elevada',value:current.retained.value,limit:limits.retention,unit:'%',direction:'>',action:'Revisar gargalos curriculares e investigar componentes com maior retenção.'},
      {name:'Desempenho baixo',value:current.performance.value,limit:limits.performance,unit:'%',direction:'<',action:'Investigar lacunas pedagógicas e avaliar ações de reforço.'},
    ]
    return rules.filter(rule=>rule.value!==null && (rule.direction==='>'?rule.value>rule.limit:rule.value<rule.limit)).map(rule=>({...rule,row}))
  })
}
