import {describe,expect,it} from 'vitest'
import {analysisUrl,readAnalysisContext,scenarioDefaults} from './analysis-context'
import type {AnalysisContext} from './analysis-context'
import {defaults,initialLimits} from './domain'

describe('contexto da análise na URL',()=>{
  it('restaura recorte, cenários e limites em outra abertura da página',()=>{
    const context:AnalysisContext={
      filters:{year:2024,region:'Sudeste',uf:'SP',city:'São Paulo',level:'Técnico'},
      scenario:{a:[0,0,0],b:[71,50,30]},
      level:'Superior',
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
      level:'Básico',
      limits:initialLimits,
    })
  })

  it('remove parâmetros antigos ao restaurar os valores padrão',()=>{
    const context=readAnalysisContext(new URLSearchParams())
    expect(analysisUrl('/simulador?cenario=b&ano=2024&pesos-b=71,50,30',context)).toBe('/simulador?cenario=b')
  })
})
