import {expect,it} from 'vitest'
import {defaults,levels,localRepository,observations,places,source,validate} from './domain'
import {indicatorCsv,scenarioCsv,scenarioReport} from './reports'
import type {Scenario} from './analysis-context'

it('cobre todas as UFs com oferta variável, coortes válidas e EaD no superior',()=>{
  const rows=localRepository.read({...defaults,year:2024})
  expect(places).toHaveLength(27)
  expect(new Set(rows.map(row=>row.uf)).size).toBe(27)
  expect(new Set(levels.map(level=>rows.filter(row=>row.level===level).length)).size).toBeGreaterThan(1)
  expect(validate(observations)).toBe(true)
  const superior=rows.filter(row=>row.level==='Superior')
  const total=superior.reduce((sum,row)=>sum+row.enrolled,0)
  const ead=superior.filter(row=>row.modality==='EaD').reduce((sum,row)=>sum+row.enrolled,0)
  expect(ead/total).toBeGreaterThan(.45)
  expect(ead/total).toBeLessThan(.56)
})

it('gera uma tabela única de indicadores com fonte, ano e nível em cada linha',()=>{
  const f={...defaults,year:2024,uf:'SE',level:'Técnico'}
  const rows=localRepository.read(f)
  const lines=indicatorCsv(rows,f).split('\r\n')
  expect(lines[0]).toMatch(/^"Fonte";"Natureza";"Ano";"Recorte";"Nível do recorte"/)
  expect(lines).toHaveLength(rows.length+1)
  expect(lines.slice(1).every(line=>line.includes(source)&&line.includes('"2024";"SE";"Técnico"'))).toBe(true)
})

it('mantém no relatório as instituições excluídas de um cenário e mostra o motivo',()=>{
  const row={...observations[0],performance:null}
  const scenario:Scenario={a:[50,30,20],b:[100,0,0]}
  const report=scenarioReport([row],row.level,scenario)
  expect(report.entries[0]).toMatchObject({a:undefined,b:{position:1},missingA:['Baixo desempenho'],missingB:[],delta:null})
  const csv=scenarioCsv(report,{...defaults,year:row.year},row.level,scenario)
  expect(csv.split('\r\n')).toHaveLength(2)
  expect(csv).toContain('"Motivo da exclusão A"')
  expect(csv).toContain('"Baixo desempenho"')
})
