import {describe,expect,it} from 'vitest'
import {defaults,detect,initialLimits,localRepository,observations,percentage,priority,rank,stages,summarize,validate} from './domain'

describe('base e indicadores',()=>{
  it('valida chaves únicas, cobertura e coortes',()=>{
    expect(validate(observations)).toBe(true)
    expect(validate([observations[0],observations[0]])).toBe(false)
    expect(validate([{...observations[0],dropout:observations[0].enrolled+1}])).toBe(false)
  })
  it('combina coortes com ponderação e preserva valores ausentes',()=>{
    const base=observations[0]
    const records=[{...base,enrolled:100,dropout:10},{...base,enrolled:900,dropout:180},{...base,enrolled:500,dropout:null}]
    expect(summarize(records).dropout).toEqual({coverage:2,value:19})
    expect(percentage(0,0)).toBeNull()
    expect(summarize([{...base,enrolled:0,dropout:0}]).dropout.value).toBeNull()
    expect(summarize([]).performance.value).toBeNull()
  })
  it('contém apenas escolas de ensino fundamental e médio e preserva seus identificadores',()=>{
    expect(observations).toHaveLength(240)
    expect(new Set(observations.map(row=>row.level))).toEqual(new Set(['Básico']))
    expect(new Set(observations.map(row=>row.course))).toEqual(new Set(stages))
    expect(observations[0]).toMatchObject({id:'PA-000',enrolled:890,year:2022})
    expect(localRepository.read(defaults)).toHaveLength(48)
  })
  it('aplica filtros cumulativos e aceita recorte vazio',()=>{
    const rows=localRepository.read({...defaults,region:'Nordeste',uf:'SE',city:'Aracaju',year:2023})
    expect(rows).toHaveLength(2)
    expect(rows.every(r=>r.city==='Aracaju'&&r.level==='Básico'&&r.year===2023)).toBe(true)
    expect(localRepository.read({...defaults,region:'Norte',uf:'SE'})).toEqual([])
  })
})
describe('prioridade multicritério',()=>{
  it('reproduz os exemplos e o efeito da mudança de pesos',()=>{
    expect(priority([20,10,30],[50,30,20])).toEqual({score:19,contributions:[10,3,6]})
    expect(priority([10,30,20],[50,30,20])?.score).toBe(18)
    expect(priority([20,10,30],[0,100,0])?.score).toBe(10)
    expect(priority([10,30,20],[0,100,0])?.score).toBe(30)
  })
  it('valida pesos e ignora ausência somente em critério inativo',()=>{
    expect(()=>priority([20,10,30],[0,0,0])).toThrow()
    expect(()=>priority([20,10,30],[-1,5,2])).toThrow()
    expect(priority([20,10,null],[50,30,20])).toBeNull()
    expect(priority([20,10,null],[50,50,0])?.score).toBe(15)
  })
  it('exclui ausências, indica empates e desempata por identificador',()=>{
    const r={...observations[0],performance:75}
    const rows=[{...r,id:'b'},{...r,id:'a'},{...r,id:'c',performance:null}]
    expect(rank(rows,[0,0,100]).ordered.map(x=>[x.row.id,x.tied])).toEqual([['a',true],['b',true]])
    expect(rank(rows,[0,0,100]).excluded[0].id).toBe('c')
    expect(()=>rank([r,{...r,year:r.year+1}],[1,0,0])).toThrow()
  })
})
it('sinaliza crescimento em pontos percentuais e compara limiares estritos',()=>{
  const r={...observations[0],enrolled:100,dropout:15,retained:20,performance:60}
  const previous={...r,year:r.year-1,dropout:10}
  const alerts=detect([r],[previous],initialLimits)
  expect(alerts.map(a=>a.name)).toEqual(['Crescimento da evasão'])
  expect(alerts[0].value).toBe(5)
})
