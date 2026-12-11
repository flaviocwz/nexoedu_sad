export const levels = ['Básico', 'Técnico', 'Superior'] as const
export type Level = typeof levels[number]
export const years = [2022, 2023, 2024, 2025, 2026]
export const places = [
  ['Norte','PA','Belém','Santarém'], ['Norte','AM','Manaus','Parintins'],
  ['Nordeste','SE','Aracaju','Itabaiana'], ['Nordeste','BA','Salvador','Feira de Santana'],
  ['Nordeste','PE','Recife','Caruaru'], ['Centro-Oeste','GO','Goiânia','Anápolis'],
  ['Centro-Oeste','MT','Cuiabá','Rondonópolis'], ['Sudeste','SP','São Paulo','Campinas'],
  ['Sudeste','MG','Belo Horizonte','Uberlândia'], ['Sudeste','RJ','Rio de Janeiro','Niterói'],
  ['Sul','PR','Curitiba','Londrina'], ['Sul','RS','Porto Alegre','Pelotas'],
  ['Norte','AC','Rio Branco','Cruzeiro do Sul'], ['Norte','AP','Macapá','Santana'],
  ['Norte','RO','Porto Velho','Ji-Paraná'], ['Norte','RR','Boa Vista','Rorainópolis'],
  ['Norte','TO','Palmas','Araguaína'], ['Nordeste','AL','Maceió','Arapiraca'],
  ['Nordeste','CE','Fortaleza','Sobral'], ['Nordeste','MA','São Luís','Imperatriz'],
  ['Nordeste','PB','João Pessoa','Campina Grande'], ['Nordeste','PI','Teresina','Parnaíba'],
  ['Nordeste','RN','Natal','Mossoró'], ['Centro-Oeste','DF','Brasília'],
  ['Centro-Oeste','MS','Campo Grande','Dourados'], ['Sudeste','ES','Vitória','Linhares'],
  ['Sul','SC','Florianópolis','Joinville']
]
export const regions = [...new Set(places.map(p => p[0]))]
export const resources = ['Acessibilidade','Conectividade','Laboratórios','Bibliotecas']
export const source = 'Base sintética NexoEdu · v2.0'
export type Filters = {year:number; region:string; uf:string; city:string; level:string}
export const defaults: Filters = {year:2026, region:'',uf:'',city:'',level:''}
export type Row = {
  id:string; year:number; level:Level; region:string; uf:string; city:string;
  institution:string; course:string; modality:string; network:string; enrolled:number;
  dropout:number|null; retained:number|null; performance:number|null; infrastructure:boolean[]; age:number[];
}
const profilesByLevel = [
  {courses:['Ensino Fundamental','Ensino Médio'], sizes:[190,440,820,1190], growth:.006, retention:3},
  {courses:['Técnico em Informática','Técnico em Administração','Técnico em Logística'], sizes:[75,140,285,510], growth:.035, retention:8},
  {courses:['Licenciatura em Pedagogia','Bacharelado em Administração','Tecnologia em Sistemas para Internet'], sizes:[90,220,590,1350], growth:.026, retention:10},
]
const institutionNames = [
  ['Escola Horizonte','Escola Caminhos','Colégio Veredas','Escola Estação'],
  ['Centro Técnico Horizonte','Instituto Trilhas','Escola Técnica Veredas','Centro Técnico Estação'],
  ['Faculdade Ipê','Centro Universitário Veredas','Faculdade Estação','Instituto Superior Caminhos'],
]
const ageWeights = [
  [.83,.16,.008], [.06,.31,.38], [.001,.07,.60],
]
const largeMarkets = new Set(['SP','RJ','MG','BA','PR','RS','CE','PE','DF'])
export const observations: Row[] = places.flatMap(([region,uf,...cities],s) =>
  cities.flatMap((city,c) => levels.flatMap((level,l) => {
    const profile=profilesByLevel[l]
    const offerings=2+Number(c===0 && (l===0 || largeMarkets.has(uf)))+Number(c===0 && l===0 && largeMarkets.has(uf))
    return institutionNames[l].slice(0,offerings).flatMap((name,u)=> {
      const id=uf+'-'+c+l+u
      const seed=s*131+c*43+l*73+u*17
      const network=l===0
        ? (u%3===0?'Municipal':u%3===1?'Estadual':'Privada')
        : l===1
          ? (seed%10<6?(seed%2===0?'Estadual':'Federal'):'Privada')
          : (seed%10<2?(seed%2===0?'Federal':'Estadual'):'Privada')
      const modality=l===2 && network==='Privada' && seed%3!==0?'EaD':l===1 && seed%5===0?'Híbrida':'Presencial'
      const course=profile.courses[u%profile.courses.length]
      const size=profile.sizes[(seed*7)%profile.sizes.length]
      return years.map((year,y)=>{
        const enrolled=Math.round(size*(1+profile.growth*y)*(c===0?1.18:.82)*(0.84+(seed%21)/50))
        const baseRate=l===0?(u%2===0?.5:2.7):l===1?5.8:8.2
        const variation=(seed%31)/10+(y===4 && seed%19===0?3.8:0)
        const rate=baseRate+variation+(modality==='EaD'?3:0)-(l===0?.08:.22)*y
        const weights=l===0 && u%2===1?[.10,.82,.07]:ageWeights[l]
        const age=weights.map(share=>Math.floor(enrolled*share))
        return {id,year,level,region,uf,city,institution:name+' · '+city,course,modality,network,enrolled,
          dropout:Math.round(enrolled*rate/100),retained:Math.round(enrolled*(profile.retention+seed%12)/100),
          performance:seed%23===0?null:53+(seed*7+y*2)%40,
          infrastructure:resources.map((_,i)=>(seed*7+i*17+y*3)%100<[79,88,72,76][i]),
          age:[...age,enrolled-age.reduce((sum,value)=>sum+value,0)]}
      })
    })
  })))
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
