import {describe,expect,it} from 'vitest'
import {analysisUrl,readAnalysisContext,scenarioDefaults} from './analysis-context'
import type {AnalysisContext} from './analysis-context'
import {defaults,initialLimits} from './domain'

describe('contexto da análise na URL',()=>{
  it('restaura recorte, cenários e limites em outra abertura da página',()=>{
    const context:AnalysisContext={
      filters:{year:2024,region:'Sudeste',uf:'SP',city:'São Paulo'},
      scenario:{a:[0,0,0],b:[71,50,30]},
      limits:{...initialLimits,dropout:12.5},
    }
    const url=new URL(analysisUrl('/recomendacoes?cenario=b',context),'https://nexoedu.example')
    expect(url.searchParams.get('cenario')).toBe('b')
    expect(readAnalysisContext(url.searchParams)).toEqual(context)
  })

  it('descarta filtros incompatíveis e pesos inválidos',()=>{
    const params=new URLSearchParams('ano=2035&regiao=Nordeste&uf=SP&municipio=São Paulo&pesos-b=71,0,101&limite-dropout=NaN')
    expect(readAnalysisContext(params)).toEqual({
      filters:{...defaults,region:'Nordeste'},
      scenario:scenarioDefaults,
      limits:initialLimits,
    })
  })

  it('reabre links antigos com o território, o período e os pesos preservados',()=>{
    const oldLink='/recomendacoes?cenario=b&ano=2024&uf=SE&nivel=Técnico&nivel-cenario=Superior&pesos-b=71,50,30'
    const params=new URL(oldLink,'https://nexoedu.example').searchParams
    const context=readAnalysisContext(params)
    expect(context.filters).toEqual({...defaults,year:2024,uf:'SE'})
    expect(context.scenario.b).toEqual([71,50,30])
    const updated=new URL(analysisUrl(oldLink,context),'https://nexoedu.example')
    expect(updated.searchParams.has('nivel')).toBe(false)
    expect(updated.searchParams.has('nivel-cenario')).toBe(false)
    expect(updated.searchParams.get('cenario')).toBe('b')
  })

  it('remove parâmetros antigos ao restaurar os valores padrão',()=>{
    const context=readAnalysisContext(new URLSearchParams())
    expect(analysisUrl('/simulador?cenario=b&ano=2024&pesos-b=71,50,30&nivel=Técnico&nivel-cenario=Superior',context)).toBe('/simulador?cenario=b')
  })
})
