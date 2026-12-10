import {defaultWeights,defaults,initialLimits,levels,places,regions,years} from './domain'
import type {Filters,Weights} from './domain'

export type Scenario = {a:Weights;b:Weights}
export const scenarioDefaults:Scenario={a:defaultWeights,b:[20,50,30]}

export type AnalysisContext = {
  filters:Filters
  scenario:Scenario
  level:string
  limits:typeof initialLimits
}

function allowed(value:string|null, options:readonly string[], fallback='') {
  return value!==null && options.includes(value) ? value : fallback
}

function readWeights(value:string|null, fallback:Weights):Weights {
  if(value===null || !/^\d{1,3},\d{1,3},\d{1,3}$/.test(value)) return fallback
  const [a,b,c]=value.split(',').map(Number)
  return a<=100 && b<=100 && c<=100 ? [a,b,c] : fallback
}

export function readAnalysisContext(params:URLSearchParams):AnalysisContext {
  const year=Number(params.get('ano'))
  const region=allowed(params.get('regiao'),regions)
  const scopedPlaces=places.filter(place=>!region || place[0]===region)
  const uf=allowed(params.get('uf'),scopedPlaces.map(place=>place[1]))
  const city=allowed(params.get('municipio'),scopedPlaces.filter(place=>!uf || place[1]===uf).flatMap(place=>place.slice(2)))
  const limits={...initialLimits}
  for(const key of Object.keys(limits) as (keyof typeof limits)[]){
    const raw=params.get('limite-'+key)
    if(raw===null || raw.trim()==='') continue
    const value=Number(raw)
    if(Number.isFinite(value) && value>=0 && value<=100) limits[key]=value
  }
  return {
    filters:{year:years.includes(year)?year:defaults.year,region,uf,city,level:allowed(params.get('nivel'),levels)},
    scenario:{a:readWeights(params.get('pesos-a'),scenarioDefaults.a),b:readWeights(params.get('pesos-b'),scenarioDefaults.b)},
    level:allowed(params.get('nivel-cenario'),levels,levels[0]),
    limits,
  }
}

export function analysisUrl(path:string, context:AnalysisContext) {
  const url=new URL(path,'https://nexoedu.invalid')
  const {filters,scenario,level,limits}=context
  const entries=[
    ['ano',filters.year===defaults.year?'':String(filters.year)],
    ['regiao',filters.region],['uf',filters.uf],['municipio',filters.city],['nivel',filters.level],
    ['pesos-a',scenario.a.join(',')===scenarioDefaults.a.join(',')?'':scenario.a.join(',')],
    ['pesos-b',scenario.b.join(',')===scenarioDefaults.b.join(',')?'':scenario.b.join(',')],
    ['nivel-cenario',level===levels[0]?'':level],
  ]
  for(const key of Object.keys(limits) as (keyof typeof limits)[]){
    entries.push(['limite-'+key,limits[key]===initialLimits[key]?'':String(limits[key])])
  }
  for(const [key,value] of entries){
    if(value) url.searchParams.set(key,value)
    else url.searchParams.delete(key)
  }
  return url.pathname+url.search+url.hash
}
