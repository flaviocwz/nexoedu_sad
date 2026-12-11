import {Fragment,StrictMode,useCallback,useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Activity,ArrowDownRight,ArrowLeft,ArrowRight,ArrowUpRight,BarChart3,BookOpen,BrainCircuit,Building2,CalendarDays,ChartNoAxesCombined,ChevronDown,ChevronRight,CircleHelp,Database,Download,FileText,FlaskConical,GraduationCap,House,Info,Layers3,Lightbulb,MapPin,Ellipsis,Printer,RotateCcw,Search,Settings,SlidersHorizontal,TriangleAlert,Users,Wrench,X} from 'lucide-react'
import type {LucideIcon} from 'lucide-react'
import type {CSSProperties,ReactNode} from 'react'
import {defaults,criteria,detect,initialLimits,levels,localRepository,observations,places,regions,resources,source,summarize,validate,years} from './domain'
import type {Filters,Row,Weights} from './domain'
import {Bars,BrazilMap,Donut,Lines,number,pct} from './charts'
import {analysisUrl,readAnalysisContext,scenarioDefaults} from './analysis-context'
import type {AnalysisContext,Scenario} from './analysis-context'
import {decision,downloadCsv,indicatorCsv,scenarioCsv,scenarioReport,scopeName} from './reports'
import {DarkCharts,themes,useMobileTheme} from './theme'
import './style.css'

const routes = [
  ['/', 'Panorama', House, 'Panorama Educacional', 'Acompanhe os principais indicadores e tendências da educação.'],
  ['/territorios','Territórios',MapPin,'Inteligência Territorial','Compare indicadores entre regiões, estados e municípios.'],
  ['/estudantes','Estudantes',Users,'Estudantes','Explore o perfil agregado e a permanência estudantil.'],
  ['/cursos','Cursos e Escolas',GraduationCap,'Cursos e Escolas','Explore a oferta educacional por nível e modalidade.'],
  ['/instituicoes','Instituições',Building2,'Instituições de Ensino','Consulte e compare instituições em recortes compatíveis.'],
  ['/infraestrutura','Infraestrutura',Wrench,'Infraestrutura Educacional','Analise a disponibilidade de recursos educacionais por território.'],
  ['/indicadores','Indicadores',BarChart3,'Indicadores Educacionais','Acompanhe definições, séries históricas e diferenças territoriais.'],
  ['/inteligencia','Inteligência',BrainCircuit,'Inteligência e Mineração','Identifique indicadores críticos com regras transparentes.'],
  ['/simulador','Simulador',SlidersHorizontal,'Simulador de Decisões','Compare prioridades sob diferentes pesos de decisão.'],
  ['/recomendacoes','Recomendações',Lightbulb,'Central de Recomendações','Consulte prioridades, fatores e próximas ações sugeridas.'],
  ['/relatorios','Relatórios',FileText,'Relatórios','Revise e exporte os indicadores do recorte selecionado.'],
  ['/configuracoes','Administração',Settings,'Administração','Consulte a origem, a qualidade e os parâmetros da demonstração.'],
] as const
const profiles = ['Gestor público','Instituição de ensino','Pesquisador','Sociedade','Administração']
const navGroups = [['VISÃO GERAL',0,6],['APOIO À DECISÃO',6,10],['GESTÃO',10,12]] as const
const valid = validate(observations)
const ageLabels = ['0–14 anos','15–17 anos','18–24 anos','25 anos ou mais']
const signed = (value:number,digits=1)=>(value>0?'+':'')+number(value,digits)
function Select({label,value,options,onChange}:{label:string;value:string|number;options:(string|number|[string|number,string])[];onChange:(value:string)=>void}) {
  return <label className="field"><span>{label}</span><span className="select-wrap"><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{options.map(item=>{
    const [id,name]=Array.isArray(item)?item:[item,item]
    return <option key={id} value={id}>{name}</option>
  })}</select><ChevronDown size={14}/></span></label>
}
function Panel({title,sub,icon:Icon,action,children,className=''}:{title:string;sub?:string;icon?:LucideIcon;action?:ReactNode;children:ReactNode;className?:string}) {
  return <section className={'panel '+className}><div className="panel-heading"><div><h2>{Icon&&<Icon size={17}/>} {title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>{children}</section>
}
function Badge({children,tone='green'}:{children:ReactNode;tone?:string}){return <span className={'badge '+tone}>{children}</span>}
function Metric({label,value,icon:Icon,color,detail,positive,direction}:{label:string;value:string;icon:LucideIcon;color:string;detail:string;positive?:boolean;direction?:'up'|'down'}){
  return <article className="metric"><div className="metric-top"><span className={'metric-icon '+color}><Icon size={20}/></span><span>{label}</span></div><strong>{value}</strong><small className={positive===undefined?'':positive?'good':'poor'}>{direction==='up'&&<ArrowUpRight size={14}/>}{direction==='down'&&<ArrowDownRight size={14}/>}{detail}</small></article>
}
function Table({heads,children}:{heads:string[];children:ReactNode}) {
  return <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de dados"><table><thead><tr>{heads.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}
function Empty({children='Nenhum resultado para este recorte.'}:{children?:ReactNode}){return <div className="empty"><Info size={21}/><p>{children}</p></div>}
function Metrics({rows,prior}:{rows:Row[];prior:Row[]}){
  const m=summarize(rows),p=summarize(prior)
  const change=p.enrolled?Math.round((m.enrolled-p.enrolled)/p.enrolled*1000)/10:null
  const delta=m.dropout.value!==null&&p.dropout.value!==null?Math.round((m.dropout.value-p.dropout.value)*10)/10:null
  return <div className="metrics">
    <Metric label="Matrículas" value={number(m.enrolled)} icon={GraduationCap} color="blue" detail={change===null?'Total do recorte':signed(change)+'% vs. ano anterior'} positive={change===null||change===0?undefined:change>0} direction={change===null||change===0?undefined:change>0?'up':'down'}/>
    <Metric label="Instituições" value={number(m.units)} icon={Building2} color="sky" detail="Unidades na amostra"/>
    <Metric label="Taxa de evasão" value={pct(m.dropout.value)} icon={ChartNoAxesCombined} color="mint" detail={delta===null?'Coorte anual simulada':signed(delta)+' p.p. vs. ano anterior'} positive={delta===null||delta===0?undefined:delta<0} direction={delta===null||delta===0?undefined:delta>0?'up':'down'}/>
    <Metric label="Taxa de retenção" value={pct(m.retained.value)} icon={Users} color="purple" detail="Coorte anual simulada"/>
  </div>
}
function Trend({f,kind='enrolled'}:{f:Filters;kind?:'enrolled'|'dropout'|'retained'|'performance'}){
  const names=f.level?[f.level]:kind==='enrolled'||kind==='performance'?[...levels]:['Todos os níveis']
  const values=years.filter(y=>y<=f.year)
  return <Lines labels={values.map(String)} unit={kind==='enrolled'?'':'%'} series={names.map(name=>({name,data:values.map(year=>{
    const m=summarize(localRepository.read({...f,year,level:name==='Todos os níveis'?'':name}))
    return kind==='enrolled'?m.enrolled:m[kind].value
  })}))}/>
}
function Dashboard({f,rows,prior,go,limits,canAnalyze}:{f:Filters;rows:Row[];prior:Row[];go:(path:string)=>void;limits:typeof initialLimits;canAnalyze:boolean}){
  const m=summarize(rows)
  const alerts=detect(rows,prior,limits)
  const critical=alerts.filter(a=>a.name==='Evasão elevada').length
  return <>
    <Metrics rows={rows} prior={prior}/>
    <div className="split-major">
      <Panel title="Evolução das matrículas" sub="Série histórica por nível de ensino" action={<Badge tone="neutral"><CalendarDays size={13}/> 2022–{f.year}</Badge>}><Trend f={f}/></Panel>
      <Panel title="Distribuição das matrículas" sub="Participação por nível de ensino"><Donut items={levels.map(level=>({name:level,value:summarize(rows.filter(row=>row.level===level)).enrolled}))} center={number(m.enrolled)} caption="matrículas"/></Panel>
    </div>
    {canAnalyze&&<div className="split-even">
      <Panel title="Inteligência NexoEdu" sub="Análise do recorte selecionado" icon={Lightbulb} className="insight">
        <div className="insight-body"><span className="insight-icon"><BrainCircuit size={24}/></span><div><strong>{critical?critical+' instituições com evasão elevada':'Acompanhe os sinais de permanência'}</strong><p>{critical?'A taxa de evasão dessas unidades ultrapassou o limiar demonstrativo de '+limits.dropout+'%.':'Consulte as regras e as evidências da análise exploratória.'}</p><button className="text-action" onClick={()=>go('/inteligencia')}>Explorar análise <ArrowRight size={15}/></button></div></div>
      </Panel>
      <Panel title="Alertas e destaques" sub={'Regras demonstrativas · '+f.year} icon={TriangleAlert}>
        {[['Evasão elevada','red'],['Retenção elevada','amber']].map(([name,tone])=><button className={'alert-row '+tone} key={name} onClick={()=>go('/inteligencia?regra='+encodeURIComponent(name))}><TriangleAlert size={16}/><span>{name}</span><b>{alerts.filter(a=>a.name===name).length}</b><ChevronRight size={16}/></button>)}
      </Panel>
    </div>}
  </>
}
function Territory({f,rows,set}:{f:Filters;rows:Row[];set:(f:Filters)=>void}){
  const stateItems=places.map(([_,uf])=>({name:uf,value:summarize(rows.filter(r=>r.uf===uf)).dropout.value}))
  const regionItems=regions.map(name=>({name,value:summarize(rows.filter(r=>r.region===name)).dropout.value})).sort((a,b)=>(b.value??-1)-(a.value??-1))
  const comparisonRows=localRepository.read({...f,city:''})
  const scopedPlaces=f.uf?[...new Set(comparisonRows.map(r=>r.city))]:places.filter(p=>!f.region||p[0]===f.region).map(p=>p[1])
  const pick=(name:string)=>{
    if(f.uf && scopedPlaces.includes(name) && name!==f.uf) set({...f,city:name})
    else {const place=places.find(p=>p[1]===name);if(place)set({...f,region:place[0],uf:name,city:''})}
  }
  return <><div className="split-major">
    <Panel title="Taxa de evasão por estado" sub="Selecione uma UF com cobertura na amostra"><BrazilMap items={stateItems} onSelect={pick}/><div className="map-key"><span>0%</span><i/><span>20%</span><span className="dot muted-dot"/> Sem dados</div></Panel>
    <Panel title="Evasão por região" sub="Taxa ponderada pela coorte"><Bars items={regionItems} onSelect={region=>set({...f,region,uf:'',city:''})}/><div className="territory-total"><span>Evasão no recorte</span><strong>{pct(summarize(rows).dropout.value)}</strong></div></Panel>
  </div>
  <Panel title={f.uf?'Comparação por município':'Comparação por UF'} sub="Selecione um território para detalhar o recorte nos gráficos.">
    <Table heads={['Território','Instituições','Matrículas','Evasão','Retenção']}>{scopedPlaces.map(name=>{
      const m=summarize(comparisonRows.filter(r=>f.uf?r.city===name:r.uf===name))
      return <tr key={name}><td><button className="text-action" aria-pressed={f.uf?f.city===name:undefined} onClick={()=>pick(name)}>{name} <ChevronRight size={13}/></button>{f.city===name&&<small className="cell-note">Selecionado</small>}</td><td>{m.units}</td><td>{number(m.enrolled)}</td><td>{pct(m.dropout.value)}</td><td>{pct(m.retained.value)}</td></tr>
    })}</Table>
  </Panel></>
}
function Students({f,rows,prior}:{f:Filters;rows:Row[];prior:Row[]}){
  const m=summarize(rows)
  return <><Metrics rows={rows} prior={prior}/><div className="split-even">
    <Panel title="Perfil por faixa etária" sub="Distribuição agregada das matrículas"><Donut items={ageLabels.map((name,i)=>({name,value:rows.reduce((a,r)=>a+r.age[i],0)}))} center={number(m.enrolled)} caption="matrículas"/></Panel>
    <Panel title="Evolução da evasão" sub="Percentual da coorte anual"><Trend f={f} kind="dropout"/></Panel></div>
    <Panel title="Permanência por nível" sub="Permanência operacional corresponde à parcela da coorte que não evadiu."><Table heads={['Nível','Matrículas','Permanência','Evasão','Retenção']}>{levels.filter(l=>!f.level||f.level===l).map(l=>{
      const s=summarize(rows.filter(r=>r.level===l))
      return <tr key={l}><td>{l}</td><td>{number(s.enrolled)}</td><td>{pct(s.dropout.value===null?null:100-s.dropout.value)}</td><td>{pct(s.dropout.value)}</td><td>{pct(s.retained.value)}</td></tr>
    })}</Table></Panel></>
}
function normalizeSearch(value:string) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').trim()
}
function Entities({rows,course}:{rows:Row[];course:boolean}){
  const [query,setQuery]=useState('')
  const [modality,setModality]=useState('')
  const [sort,setSort]=useState('nome')
  const [selected,setSelected]=useState<string[]>([])
  const [problem,setProblem]=useState('')
  const [detailId,setDetailId]=useState<string|null>(null)
  const revealDetail=useCallback((node:HTMLDivElement|null)=>{
    node?.scrollIntoView({block:'nearest',inline:'nearest'})
  },[])
  const normalizedQuery=normalizeSearch(query)
  const found=rows.filter(r=>(!modality||r.modality===modality)&&normalizeSearch([r.institution,r.city,r.course,r.uf].join(' ')).includes(normalizedQuery)).sort((a,b)=>sort==='nome'?(course?a.course.localeCompare(b.course):a.institution.localeCompare(b.institution)):sort==='matriculas'?b.enrolled-a.enrolled:(summarize([b]).dropout.value??-1)-(summarize([a]).dropout.value??-1))
  const compared=rows.filter(r=>selected.includes(r.id))
  const toggle=(row:Row)=>{
    setProblem('')
    if(selected.includes(row.id)){setSelected(selected.filter(id=>id!==row.id));return}
    if(compared.length===2){setProblem('Remova uma unidade para selecionar outra.');return}
    if(compared.some(r=>r.level!==row.level)){setProblem('Selecione duas unidades do mesmo nível de ensino.');return}
    setSelected([...compared.map(r=>r.id),row.id])
  }
  return <>
    <div className="metrics">
      <Metric label={course?'Ofertas de curso':'Instituições'} value={number(rows.length)} icon={course?BookOpen:Building2} color="blue" detail="Unidades na amostra"/>
      {levels.map((l,i)=><Metric key={l} label={l} value={number(rows.filter(r=>r.level===l).length)} icon={GraduationCap} color={['sky','mint','purple'][i]} detail="Unidades no recorte"/>)}
    </div>
    <Panel title={course?'Oferta de cursos':'Catálogo de instituições'} sub="Selecione duas unidades do mesmo nível para comparar.">
      <div className="table-toolbar"><label className="search"><Search size={17}/><input aria-label="Buscar por nome ou município" placeholder="Buscar por nome ou município" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {course&&<Select label="Modalidade" value={modality} options={[[ '', 'Todas'],'Presencial','Híbrida','EaD']} onChange={setModality}/>}
      <Select label="Ordenar por" value={sort} options={[[ 'nome','Nome'],['matriculas','Matrículas'],['evasao','Evasão']]} onChange={setSort}/></div>
      {problem&&<p className="validation" role="alert">{problem}</p>}
      {!!compared.length&&<div className="compare"><strong>Comparação · {compared.length}/2 unidades</strong><button className="text-action" onClick={()=>{setSelected([]);setProblem('')}}>Limpar seleção</button></div>}
      {compared.length===2&&<Table heads={['Unidade','Matrículas','Evasão','Retenção','Desempenho']}>{compared.map(r=>{const m=summarize([r]);return <tr key={r.id}><td>{course?r.course+' · ':''}{r.institution}</td><td>{number(r.enrolled)}</td><td>{pct(m.dropout.value)}</td><td>{pct(m.retained.value)}</td><td>{pct(m.performance.value)}</td></tr>})}</Table>}
      {found.length?<Table heads={['Comparar',course?'Curso / Instituição':'Instituição','Nível','Município / UF','Matrículas','Evasão']}>{found.map(r=>{
        const expanded=detailId===r.id
        const metrics=summarize([r])
        return <Fragment key={r.id}>
          <tr>
            <td><input type="checkbox" aria-label={'Comparar '+r.institution} checked={selected.includes(r.id)} onChange={()=>toggle(r)}/></td>
            <td><button className="text-action" aria-expanded={expanded} aria-controls={expanded?'detalhe-'+r.id:undefined} onClick={()=>setDetailId(expanded?null:r.id)}>{course?r.course:r.institution} <ChevronDown size={14}/></button>{course&&<small className="cell-note">{r.institution} · {r.modality}</small>}</td>
            <td><Badge tone={r.level==='Básico'?'neutral':r.level==='Superior'?'purple':'green'}>{r.level}</Badge></td>
            <td>{r.city} / {r.uf}</td><td>{number(r.enrolled)}</td><td>{pct(metrics.dropout.value)}</td>
          </tr>
          {expanded&&<tr><td colSpan={6} className="detail-cell">
            <div id={'detalhe-'+r.id} className="detail" ref={revealDetail}>
              <strong>{r.institution}</strong>
              <p>{r.course} · {r.modality} · Rede {r.network.toLowerCase()}</p>
              <p>{r.city}/{r.uf} · {r.year} · {source}</p>
              <p>{number(r.enrolled)} matrículas · {pct(metrics.dropout.value)} de evasão · {pct(metrics.retained.value)} de retenção</p>
            </div>
          </td></tr>}
        </Fragment>
      })}</Table>:<Empty/>}
    </Panel>
  </>
}
function Infra({rows}:{rows:Row[]}){
  const m=summarize(rows)
  return <><div className="metrics">{resources.map((r,i)=><Metric key={r} label={r} value={pct(m.infrastructure[i])} icon={[Activity,Layers3,FlaskConical,BookOpen][i]} color={['blue','sky','mint','purple'][i]} detail={m.units+' instituições observadas'}/>)}</div>
    <div className="split-even"><Panel title="Disponibilidade de recursos" sub="Instituições com o recurso sobre instituições observadas"><Bars items={resources.map((name,i)=>({name,value:m.infrastructure[i]}))}/></Panel>
    <Panel title="Cobertura de infraestrutura" sub="Quantidade de recursos disponíveis por instituição"><Donut items={[4,3,2,1,0].map(n=>({name:n+' recursos',value:rows.filter(r=>r.infrastructure.filter(Boolean).length===n).length}))} center={number(m.units)} caption="instituições"/></Panel></div>
    <Panel title="Recursos por território"><Table heads={['Região','Cobertura',...resources]}>{regions.filter(r=>rows.some(x=>x.region===r)).map(r=>{const s=summarize(rows.filter(x=>x.region===r));return <tr key={r}><td>{r}</td><td>{s.units} unidades</td>{s.infrastructure.map((value,i)=><td key={i}>{pct(value)}</td>)}</tr>})}</Table></Panel></>
}
function Indicators({rows,prior,f}:{rows:Row[];prior:Row[];f:Filters}){
  const m=summarize(rows)
  return <><Metrics rows={rows} prior={prior}/><div className="split-even"><Panel title="Evasão e evolução temporal" sub="Taxa da coorte anual"><Trend f={f} kind="dropout"/></Panel>
    <Panel title="Evasão por território" sub="Comparação entre regiões"><Bars items={regions.map(name=>({name,value:summarize(rows.filter(r=>r.region===name)).dropout.value}))}/></Panel></div>
    <div className="split-even"><Panel title="Evolução da retenção"><Trend f={f} kind="retained"/></Panel><Panel title="Desempenho percentual por nível" sub="Séries de avaliações sintéticas independentes"><Trend f={f} kind="performance"/></Panel></div>
    <Panel title="Catálogo de indicadores"><Table heads={['Indicador','Definição e unidade','Cobertura']}>
      <tr><td>Matrículas</td><td>Soma das matrículas observadas, em registros</td><td>{m.units} unidades</td></tr>
      <tr><td>Evasão</td><td>Evadidos divididos pela coorte anual, em %</td><td>{m.dropout.coverage} coortes</td></tr>
      <tr><td>Retenção</td><td>Estudantes que excederam a duração esperada divididos pela coorte anual, em %</td><td>{m.retained.coverage} coortes</td></tr>
      <tr><td>Desempenho</td><td>Resultado percentual sintético ponderado pelas matrículas, calculado por nível</td><td>{f.level?m.performance.coverage+' unidades':levels.map(l=>l+': '+summarize(rows.filter(r=>r.level===l)).performance.coverage).join(' · ')}</td></tr>
    </Table></Panel></>
}
function Intelligence({rows,prior,limits,go,focus}:{rows:Row[];prior:Row[];limits:typeof initialLimits;go:(p:string)=>void;focus:string}){
  const alerts=detect(rows,prior,limits)
  const names=['Evasão elevada','Crescimento da evasão','Retenção elevada','Desempenho baixo']
  const [selectedRule,setFilter]=useState(focus)
  const filter=names.includes(selectedRule)?selectedRule:''
  useEffect(()=>setFilter(focus),[focus])
  const filtered=alerts.filter(a=>!filter||a.name===filter)
  return <><div className="metrics">{names.map((name,i)=><Metric key={name} label={name} value={number(alerts.filter(a=>a.name===name).length)} icon={[TriangleAlert,ChartNoAxesCombined,Users,Activity][i]} color={['blue','sky','mint','purple'][i]} detail="Ocorrências no recorte"/>)}</div>
    <Panel title="Alertas por regra" sub="Os limiares são parâmetros ilustrativos." action={<button className="primary" onClick={()=>go('/simulador')}>Avaliar prioridades <ArrowRight size={16}/></button>}>
      <div className="table-toolbar"><Select label="Regra" value={filter} options={[[ '', 'Todas'],...names]} onChange={setFilter}/></div>
      {filtered.length?<div className="stack">{filtered.map(a=><details className="disclosure" key={a.row.id+a.name}><summary><span><strong>{a.name}</strong><small>{a.row.institution} · {a.row.level}</small></span><Badge tone="amber">{number(a.value,1)} {a.unit}</Badge></summary><div className="disclosure-body"><p>Limiar da regra: {a.direction} {a.limit} {a.unit} · {a.name==='Crescimento da evasão'?(a.row.year-1)+'–':''}{a.row.year} · {number(a.row.enrolled)} matrículas na coorte atual.</p><p>{a.action}</p><p>{source} · Cobertura parcial.</p></div></details>)}</div>:<Empty>Nenhum alerta para este recorte e regra.</Empty>}
    </Panel></>
}
type ScenarioKey = 'a'|'b'
function Simulator({rows,f,level,setLevel,scenario,setScenario,active,setActive,go}:{rows:Row[];f:Filters;level:string;setLevel:(l:string)=>void;scenario:Scenario;setScenario:(s:Scenario)=>void;active:ScenarioKey;setActive:(key:ScenarioKey)=>void;go:(p:string)=>void}){
  const report=scenarioReport(rows,level,scenario)
  const {a,b,entries}=report
  const matches=new Map(b.data?.ordered.map(item=>[item.row.id,item]))
  const exportScenario=()=>downloadCsv('nexoedu-cenarios',scenarioCsv(report,f,level,scenario))
  const changes=entries.flatMap(entry=>entry.delta?[{name:entry.row.institution,id:entry.row.id,delta:entry.delta}]:[])
    .sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta)).slice(0,5)
  return <div className="decision-grid">
    <Panel title="Configurar cenários" sub="Defina pesos para os mesmos critérios nos cenários A e B.">
      <Select label="Nível de comparação" value={level} options={f.level?[f.level]:[...levels]} onChange={setLevel}/>
      <div className="segment" aria-label="Cenário editado">{(['a','b'] as const).map(key=><button key={key} aria-pressed={key===active} onClick={()=>setActive(key)}>Cenário {key.toUpperCase()}</button>)}</div>
      {criteria.map((name,i)=><label className="slider" key={name}><span>{name}<b>{scenario[active][i]}</b></span><input type="range" min="0" max="100" value={scenario[active][i]} onChange={e=>{const next=[...scenario[active]] as Weights;next[i]=Number(e.target.value);setScenario({...scenario,[active]:next})}}/></label>)}
      <button className="secondary full" onClick={()=>setScenario(scenarioDefaults)}><RotateCcw size={16}/> Restaurar pesos</button>
      <p className="muted note">Pontuação = média ponderada dos critérios ativos, em escala de 0 a 100. Valores maiores indicam maior prioridade no cenário.</p>
    </Panel>
    <div className="stack">
      <div className="ranking-overview">
        {([['A',a],['B',b]] as const).map(([key,result])=>
          <Panel key={key} title={'Top 5 · Cenário '+key}>
            {result.data?.ordered.length?<ol className="ranking-list">{result.data.ordered.slice(0,5).map(entry=>
              <li key={entry.row.id}><span>{entry.row.institution}</span><b>{number(entry.score,2)}</b></li>)}</ol>:<p className="muted">Sem posições disponíveis.</p>}
          </Panel>)}
        <Panel title="Maiores mudanças" sub="Do cenário A para o B" className="ranking-moves">
          {changes.length?<ul className="ranking-list">{changes.map(entry=>
            <li key={entry.id}><span>{entry.name}</span><b>{entry.delta>0?'↑':'↓'} {Math.abs(entry.delta)}</b></li>)}</ul>:<p className="muted">Sem mudança entre posições comparáveis.</p>}
        </Panel>
      </div>
      <Panel title="Comparação de prioridades" sub={level+' · '+scopeName(f)+' · '+f.year} action={<button className="secondary" onClick={exportScenario} disabled={!!(a.error||b.error)}><Download size={16}/> CSV</button>}>
        {a.error&&<p className="validation" role="alert">Cenário A · {a.error}</p>}{b.error&&<p className="validation" role="alert">Cenário B · {b.error}</p>}
        {(a.data?.ordered.length||b.data?.ordered.length)?<Table heads={['Instituição','Posição A','Pontos A','Posição B','Pontos B','Δ posição','Δ pontos']}>
          {[...new Set([...(a.data?.ordered??[]).map(x=>x.row.id),...matches.keys()])].map(id=>{const x=a.data?.ordered.find(i=>i.row.id===id);const y=matches.get(id);const row=(x??y)!.row
            return <tr key={id}><td><details><summary>{row.institution}</summary><small>{[['A',x],['B',y]].map(([label,item])=>typeof item==='object'?label+' · '+item.contributions.map((c,i)=>criteria[i]+' '+number(c,2)).join(' / '):'').filter(Boolean).join(' • ')}</small></details></td><td>{x?x.position+(x.tied?' (empate)':''):'N/D'}</td><td>{number(x?.score??null,2)}</td><td>{y?y.position+(y.tied?' (empate)':''):'N/D'}</td><td>{number(y?.score??null,2)}</td><td>{x&&y?signed(x.position-y.position,0):'N/D'}</td><td>{x&&y?signed(y.score-x.score,2):'N/D'}</td></tr>
          })}</Table>:<Empty>Sem alternativas elegíveis. Verifique o recorte e os pesos.</Empty>}
        {([['A',a],['B',b]] as const).map(([name,s])=>!!s.data?.excluded.length&&<details className="note" key={name}><summary>Cenário {name} · {s.data.excluded.length} sem indicador em critério ativo</summary>{s.data.excluded.map(r=><p key={r.id}>{r.institution}</p>)}</details>)}
      </Panel>
      <Panel title="Recomendações do cenário" icon={Lightbulb} className="insight"><div className="scenario-actions"><button className="primary" disabled={!!(active==='a'?a.error:b.error)} onClick={()=>go('/recomendacoes?cenario='+active)}>Abrir recomendações do cenário {active.toUpperCase()} <ArrowRight size={16}/></button><button className="secondary" onClick={()=>go('/relatorios?modelo=cenarios')}><FileText size={16}/> Relatório A/B</button></div></Panel>
    </div>
  </div>
}
function Recommendations({rows,f,level,scenario,keyName,limits,go}:{rows:Row[];f:Filters;level:string;scenario:Scenario;keyName:'a'|'b';limits:typeof initialLimits;go:(p:string)=>void}){
  const weights=scenario[keyName]
  const {data,error}=decision(rows,level,weights)
  const evidence=detect(rows,localRepository.read({...f,year:f.year-1}),limits)
  return <div className="split-major">
    <Panel title="Prioridades do cenário" sub={level+' · '+scopeName(f)+' · '+f.year} action={<Badge>Cenário {keyName.toUpperCase()}</Badge>}>
      {error&&<p className="validation">{error}</p>}
      {data?.ordered.length?<div className="stack">{data.ordered.map(item=>{
        const signals=evidence.filter(a=>a.row.id===item.row.id)
        const gaps=resources.filter((_,i)=>!item.row.infrastructure[i])
        return <details className="disclosure" key={item.row.id}><summary><span><strong>{item.position}. {item.row.institution}</strong><small>{item.row.city}/{item.row.uf} · {item.row.level}{item.tied?' · Empate':''}</small></span><Badge>{number(item.score,2)} pontos</Badge></summary>
          <div className="disclosure-body"><p>{item.contributions.map((c,i)=>criteria[i]+': '+number(c,2)+' pontos').join(' · ')}</p>
          <ul>{signals.map(a=><li key={a.name}>{a.name} ({number(a.value,1)} {a.unit}, regra {a.direction} {a.limit} {a.unit}). {a.action}</li>)}
          {!!gaps.length&&<li>Verificar a necessidade de {gaps.join(', ').toLowerCase()} antes de planejar investimentos.</li>}
          {!signals.length&&!gaps.length&&<li>Monitorar o próximo período e revisar os fatores de maior peso no cenário.</li>}</ul>
          <p>{number(item.row.enrolled)} matrículas · {f.year} · {source}</p></div></details>
      })}</div>:<Empty>Nenhuma instituição elegível neste cenário.</Empty>}
    </Panel>
    <Panel title="Critérios do cenário" icon={SlidersHorizontal}><Bars items={criteria.map((name,i)=>({name,value:weights[i]}))} unit=""/><p className="note muted">A ordem expressa prioridades para investigação. A base sintética tem cobertura parcial. A eficácia das ações exige avaliação independente.</p><button className="secondary" onClick={()=>go('/simulador?cenario='+keyName)}><ArrowLeft size={16}/> Voltar ao simulador</button></Panel>
  </div>
}
function Reports({f,rows,prior,level,scenario,model,go}:{f:Filters;rows:Row[];prior:Row[];level:string;scenario:Scenario;model:'indicadores'|'cenarios';go:(path:string)=>void}){
  const isScenario=model==='cenarios'
  const report=isScenario?scenarioReport(rows,level,scenario):null
  const reportError=report?[report.a.error,report.b.error].filter(Boolean).join(' '):''
  const available=report?report.entries.length>0&&!reportError:rows.length>0
  const title=isScenario?'Relatório de cenários A/B':'Relatório de indicadores'
  const scope=isScenario?level:f.level||'Todos os níveis'
  const columns=f.uf&&!f.city?'Município':'UF'
  const groups=[...new Set(rows.map(row=>columns==='UF'?row.uf:row.city))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  return <>
    <div className="report-toolbar">
      <div className="segment" aria-label="Modelo de relatório">
        <button aria-pressed={!isScenario} onClick={()=>go('/relatorios')}>Indicadores</button>
        <button aria-pressed={isScenario} onClick={()=>go('/relatorios?modelo=cenarios')}>Cenários A/B</button>
      </div>
      <div className="report-actions">
        <button className="secondary" disabled={!available} onClick={()=>window.print()}><Printer size={17}/> Imprimir / Salvar PDF</button>
        <button className="primary" disabled={!available} onClick={()=>report?downloadCsv('nexoedu-cenarios',scenarioCsv(report,f,level,scenario)):downloadCsv('nexoedu-indicadores',indicatorCsv(rows,f))}><Download size={17}/> Exportar CSV</button>
      </div>
    </div>
    <Panel title={title} sub={[scopeName(f),scope,f.year,source].join(' · ')} className="report">
      <p className="report-copy">Dados simulados · Cobertura parcial · {report?report.entries.length:rows.length} instituições no recorte</p>
      {reportError&&<p className="validation" role="alert">{reportError}</p>}
      {!available&&!reportError&&<Empty/>}
      {available&&(report?<>
        <Table heads={['Cenário',...criteria]}>{(['a','b'] as const).map(key=><tr key={key}><td>{key.toUpperCase()}</td>{scenario[key].map((weight,index)=><td key={criteria[index]}>{weight}</td>)}</tr>)}</Table>
        <p className="note muted">Pontuação de 0 a 100. A variação positiva indica que a instituição subiu no ranking B.</p>
        <Table heads={['Instituição','Posição A','Pontos A','Posição B','Pontos B','Variação']}>
          {report.entries.map(entry=><tr key={entry.row.id}>
            <td><strong>{entry.row.institution}</strong><small className="cell-note">{entry.row.city}/{entry.row.uf}</small>
            {entry.missingA.length>0&&<small className="cell-note">Excluída de A · sem {entry.missingA.join(', ')}</small>}
            {entry.missingB.length>0&&<small className="cell-note">Excluída de B · sem {entry.missingB.join(', ')}</small>}
            {entry.a&&<small className="cell-note">Contribuições A · {entry.a.contributions.map((value,index)=>criteria[index]+' '+number(value,2)).join(' · ')}</small>}
            {entry.b&&<small className="cell-note">Contribuições B · {entry.b.contributions.map((value,index)=>criteria[index]+' '+number(value,2)).join(' · ')}</small>}</td>
            <td>{entry.a?.position??'N/D'}</td><td>{number(entry.a?.score??null,2)}</td>
            <td>{entry.b?.position??'N/D'}</td><td>{number(entry.b?.score??null,2)}</td><td>{entry.delta===null?'N/D':signed(entry.delta,0)}</td>
          </tr>)}
        </Table>
      </>:<>
        <Metrics rows={rows} prior={prior}/><Trend f={f} kind="dropout"/>
        <Table heads={[columns,'Nível','Matrículas','Instituições','Evasão','Retenção','Desempenho (%)']}>
          {groups.flatMap(group=>levels.flatMap(levelName=>{
            const matching=rows.filter(row=>(columns==='UF'?row.uf:row.city)===group&&row.level===levelName)
            if(!matching.length)return []
            const m=summarize(matching)
            return [<tr key={group+levelName}><td>{group}</td><td>{levelName}</td><td>{number(m.enrolled)}</td><td>{m.units}</td><td>{pct(m.dropout.value)}</td><td>{pct(m.retained.value)}</td><td>{number(m.performance.value,1)}</td></tr>]
          }))}
        </Table>
      </>)}
    </Panel>
  </>
}
function Administration({profile,setProfile,limits,setLimits}:{profile:string;setProfile:(p:string)=>void;limits:typeof initialLimits;setLimits:(x:typeof initialLimits)=>void}){
  const [tab,setTab]=useState('Catálogo de fontes')
  const descriptions=['Planejamento, cenários e relatórios.','Oferta, recursos e comparação entre unidades.','Séries históricas, metadados e exportação.','Análises agregadas e evolução territorial.','Qualidade da base e limiares demonstrativos.']
  return <Panel title="Configuração da demonstração" sub="Preferências da sessão e qualidade dos dados locais.">
    <div className="segment">{['Catálogo de fontes','Perfis de acesso','Parâmetros'].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>setTab(name)}>{name}</button>)}</div>
    {tab==='Catálogo de fontes'&&<Table heads={['Fonte','Período','Cobertura','Qualidade']}><tr><td>{source}<small className="cell-note">Fixtures locais determinísticas</small></td><td>2022–2026</td><td>{places.length} UFs · {observations.length} observações</td><td><Badge tone={valid?'green':'red'}>{valid?'Validação aprovada':'Falha na validação'}</Badge></td></tr></Table>}
    {tab==='Perfis de acesso'&&<div className="stack">{profiles.map((p,i)=><button key={p} className="profile-row" onClick={()=>setProfile(p)}><Users size={18}/><span><strong>{p}</strong><small>{descriptions[i]}</small></span>{p===profile&&<Badge>Selecionado</Badge>}</button>)}<p className="muted">Os perfis ajustam a visualização demonstrativa. A sessão não exige autenticação.</p></div>}
    {tab==='Parâmetros'&&<><div className="parameter-grid">{([['dropout','Evasão (%)'],['growth','Crescimento anual (p.p.)'],['retention','Retenção (%)'],['performance','Desempenho (%)']] as const).map(([key,label])=><label key={key} className="field"><span>{label}</span><input type="number" min="0" max="100" value={limits[key]} onChange={e=>setLimits({...limits,[key]:Math.max(0,Math.min(100,Number(e.target.value)))})}/></label>)}</div><button className="secondary" onClick={()=>setLimits(initialLimits)}><RotateCcw size={16}/> Restaurar limiares</button></>}
  </Panel>
}
const publicPaths=['/','/territorios','/estudantes','/indicadores']
const institutionPaths=['/','/estudantes','/cursos','/instituicoes','/infraestrutura','/indicadores','/inteligencia','/simulador','/recomendacoes','/relatorios']
const researcherPaths=routes.map(r=>r[0]).filter(r=>r!=='/configuracoes')
function App(){
  const {theme,dark,darkCharts,choose}=useMobileTheme()
  const [location,setLocation]=useState(window.location.pathname+window.location.search)
  const [profile,setProfileState]=useState(profiles[0])
  const [mobile,setMobile]=useState(false)
  const [filtersOpen,setFiltersOpen]=useState(false)
  const menuRef=useRef<HTMLElement>(null)
  const menuToggleRef=useRef<HTMLButtonElement>(null)
  const menuCloseRef=useRef<HTMLButtonElement>(null)
  const [help,setHelp]=useState(false)
  const [path,search]=location.split('?')
  const params=new URLSearchParams(search)
  const context=readAnalysisContext(params)
  const {filters:f,scenario,level,limits}=context
  const withContext=(next:string)=>analysisUrl(next,context)
  const replaceUrl=(next:string)=>{
    window.history.replaceState(null,'',next)
    setLocation(next)
  }
  const updateContext=(change:Partial<AnalysisContext>)=>replaceUrl(analysisUrl(location,{...context,...change}))
  const setFilters=(filters:Filters)=>updateContext({filters})
  const setScenario=(scenario:Scenario)=>updateContext({scenario})
  const setLevel=(level:string)=>updateContext({level})
  const setLimits=(limits:typeof initialLimits)=>updateContext({limits})
  const scenarioKey:ScenarioKey=params.get('cenario')==='b'?'b':'a'
  const changeScenario=(key:ScenarioKey)=>replaceUrl(withContext('/simulador?cenario='+key))
  const route=routes.find(r=>r[0]===path)
  const allowed=profile==='Sociedade'?publicPaths:profile==='Instituição de ensino'?institutionPaths:profile==='Pesquisador'?researcherPaths:routes.map(r=>r[0])
  const go=(path:string)=>{
    const next=withContext(path)
    if(window.location.pathname+window.location.search!==next)window.history.pushState(null,'',next)
    setLocation(next);setMobile(false);setFiltersOpen(false);window.scrollTo(0,0)
  }
  useEffect(()=>{
    const pop=()=>{setLocation(window.location.pathname+window.location.search);setMobile(false);setFiltersOpen(false)}
    window.addEventListener('popstate',pop);return ()=>window.removeEventListener('popstate',pop)
  },[])
  useEffect(()=>{
    if(!mobile)return
    const viewport=window.matchMedia('(max-width: 770px)')
    const closeOnDesktop=()=>{if(!viewport.matches)setMobile(false)}
    viewport.addEventListener('change',closeOnDesktop)
    menuCloseRef.current?.focus()
    return ()=>{
      viewport.removeEventListener('change',closeOnDesktop)
      menuToggleRef.current?.focus()
    }
  },[mobile])
  const changeProfile=(next:string)=>{
    setProfileState(next)
    if((next==='Sociedade'&&!publicPaths.includes(path))||(next==='Instituição de ensino'&&!institutionPaths.includes(path))||(next==='Pesquisador'&&path==='/configuracoes'))go('/')
  }
  const dockPaths=([
    '/',allowed.includes('/territorios')?'/territorios':'/estudantes',
    allowed.includes('/simulador')?'/simulador':'/indicadores',
    allowed.includes('/relatorios')?'/relatorios':'/estudantes',
  ]).filter((url,index,items)=>allowed.includes(url)&&items.indexOf(url)===index)
  const dockRoutes=routes.filter(([url])=>dockPaths.includes(url))
  const dockPosition=dockRoutes.findIndex(([url])=>url===path)
  const dockStyle={'--dock-count':dockRoutes.length+1,'--dock-position':dockPosition<0?dockRoutes.length:dockPosition} as CSSProperties
  const rows=localRepository.read(f),prior=localRepository.read({...f,year:f.year-1})
  const placesInRegion=places.filter(p=>!f.region||p[0]===f.region)
  const cities=placesInRegion.filter(p=>!f.uf||p[1]===f.uf).flatMap(p=>p.slice(2))
  const decisionLevel=f.level||level
  const page=()=>{
    if(!route)return <Empty><button className="text-action" onClick={()=>go('/')}>Página indisponível. Voltar ao Panorama <ArrowRight size={15}/></button></Empty>
    if(!allowed.includes(route[0]))return <Empty>Esta tela está fora do menu do perfil {profile}. Selecione outro perfil para continuar.</Empty>
    switch(route[0]){
      case '/':return <Dashboard f={f} rows={rows} prior={prior} go={go} limits={limits} canAnalyze={allowed.includes('/inteligencia')}/>
      case '/territorios':return <Territory f={f} rows={rows} set={setFilters}/>
      case '/estudantes':return <Students f={f} rows={rows} prior={prior}/>
      case '/cursos':return <Entities key="courses" rows={rows} course/>
      case '/instituicoes':return <Entities key="institutions" rows={rows} course={false}/>
      case '/infraestrutura':return <Infra rows={rows}/>
      case '/indicadores':return <Indicators rows={rows} prior={prior} f={f}/>
      case '/inteligencia':return <Intelligence rows={rows} prior={prior} limits={limits} go={go} focus={params.get('regra')??''}/>
      case '/simulador':return <Simulator rows={rows} f={f} level={decisionLevel} setLevel={setLevel} scenario={scenario} setScenario={setScenario} active={scenarioKey} setActive={changeScenario} go={go}/>
      case '/recomendacoes':return <Recommendations rows={rows} f={f} level={decisionLevel} scenario={scenario} keyName={scenarioKey} limits={limits} go={go}/>
      case '/relatorios':return <Reports rows={rows} f={f} prior={prior} level={decisionLevel} scenario={scenario} model={params.get('modelo')==='cenarios'?'cenarios':'indicadores'} go={go}/>
      case '/configuracoes':return <Administration profile={profile} setProfile={changeProfile} limits={limits} setLimits={setLimits}/>
    }
  }
  return <DarkCharts.Provider value={darkCharts}><div className="app" data-theme={dark?'dark':'light'}>
    <a href="#conteudo" className="skip" inert={mobile}>Ir para o conteúdo</a>
    <div className="scrim" data-open={mobile} onClick={()=>setMobile(false)} aria-hidden="true"/>
    <aside id="menu-lateral" ref={menuRef} className={'sidebar '+(mobile?'visible':'')}
      role={mobile?'dialog':undefined} aria-modal={mobile||undefined} aria-label={mobile?'Menu de navegação':undefined}
      onKeyDown={event=>{
        if(!mobile)return
        if(event.key==='Escape'){
          event.preventDefault()
          setMobile(false)
        }
        if(event.key==='Tab'){
          const controls=menuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select:not([disabled])')
          if(!controls?.length)return
          const first=controls[0],last=controls[controls.length-1]
          if(event.shiftKey?document.activeElement===first:document.activeElement===last){
            event.preventDefault()
            const target=event.shiftKey?last:first
            target.focus()
          }
        }
      }}>
      {mobile&&<button ref={menuCloseRef} className="icon-button menu-close" aria-label="Fechar menu" onClick={()=>setMobile(false)}><X size={21}/></button>}
      <a className="brand" href={withContext('/')} onClick={e=>{e.preventDefault();go('/')}}><span className="brand-icon"><i/><i/><i/></span><span><strong>Nexo<em>Edu</em></strong><small>Inteligência Educacional</small></span></a>
      <div className="mobile-theme-choice"><Select label="Tema da interface" value={theme} options={[...themes]} onChange={choose}/></div>
      <nav aria-label="Menu principal">{navGroups.map(([label,start,end])=>{
        const items=routes.slice(start,end).filter(r=>allowed.includes(r[0]))
        return items.length>0&&<div className="nav-group" key={label}><p>{label}</p>{items.map(([url,name,Icon])=><a key={url} className={path===url?'active':''} aria-current={path===url?'page':undefined} href={withContext(url)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(url)}}}><Icon size={18}/><span>{name}</span>{path===url&&<ChevronRight size={14} className="active-arrow"/>}</a>)}</div>
      })}</nav>
      <div className="sidebar-footer"><span className="status-dot"/><div><strong>Ambiente demonstrativo</strong><small>NexoEdu · Base v2.0</small></div></div>
    </aside>
    <div className="workspace" inert={mobile}>
      <header className="topbar">
        <div className="breadcrumb"><House size={16}/><span>NexoEdu</span><ChevronRight size={14}/><strong>{route?.[1]??'Página indisponível'}</strong></div>
        <a className="mobile-brand" href={withContext('/')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go('/')}}}>
          <span className="brand-icon" aria-hidden="true"><i/><i/><i/></span><strong>Nexo<em>Edu</em></strong>
        </a>
        <div className="top-actions"><button className="icon-button help-button" onClick={()=>setHelp(!help)} aria-label="Sobre os dados" aria-expanded={help}><CircleHelp size={20}/></button><div className="profile-control"><div className="avatar">{profile.split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase()}</div><Select label="Perfil demonstrativo" value={profile} options={profiles} onChange={changeProfile}/></div></div>
      </header>
      {help&&<div className="help-popover" role="status"><strong>Sobre os dados</strong><p>Os indicadores usam uma amostra sintética com instituições fictícias nas 27 UFs. Os perfis alteram o menu da demonstração.</p></div>}
      <main id="conteudo" tabIndex={-1}>
        <div className="page-heading" key={path}><div><h1>{route?.[3]??'Página indisponível'}</h1><p>{route?.[4]}</p></div><Badge tone="demo"><FlaskConical size={15}/> Amostra simulada · 27 UFs</Badge></div>
        {path==='/'&&<p className="active-scope"><MapPin size={15}/> {scopeName(f)} <span>·</span> {f.year} <span>·</span> {f.level||'Todos os níveis'}</p>}
        {route&&allowed.includes(route[0])&&path!=='/configuracoes'&&<section className="filter-section" aria-label="Filtros de análise">
          <button className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="filtros-analise" onClick={()=>setFiltersOpen(!filtersOpen)}>
            <span className="filter-glyph"><SlidersHorizontal size={19} aria-hidden="true"/></span>
            <span><strong>Filtros</strong><small>{scopeName(f)} · {f.year} · {f.level||'Todos os níveis'}</small></span>
            <ChevronDown size={18} aria-hidden="true"/>
          </button>
          <div className="filter-reveal" data-open={filtersOpen}>
            <div className="filter-reveal-inner">
              <div id="filtros-analise" className="filters">
                <div className="filter-icon" title="Filtros de análise"><SlidersHorizontal size={19}/></div>
                <Select label="Região" value={f.region} options={[[ '', 'Brasil'],...regions]} onChange={region=>setFilters({...f,region,uf:'',city:''})}/>
                <Select label="UF" value={f.uf} options={[[ '', 'Todas as UFs'],...placesInRegion.map(p=>p[1])]} onChange={uf=>setFilters({...f,uf,city:''})}/>
                <Select label="Município" value={f.city} options={[[ '', 'Todos os municípios'],...cities]} onChange={city=>setFilters({...f,city})}/>
                <Select label="Nível de ensino" value={f.level} options={[[ '', 'Todos os níveis'],...levels]} onChange={level=>setFilters({...f,level})}/>
                <Select label="Ano" value={f.year} options={[...years].reverse()} onChange={year=>setFilters({...f,year:Number(year)})}/>
                <button className="reset" onClick={()=>setFilters(defaults)}><RotateCcw size={15}/> Limpar</button>
              </div>
            </div>
          </div>
        </section>}
        {!valid&&<Empty>A validação da base identificou inconsistências.</Empty>}
        {valid&&page()}
        <footer className="data-footer"><Database size={14}/><span>{source} · {f.year} · {rows.length} instituições no recorte · Cobertura parcial</span><span className="coverage-note">Categorias de ensino exclusivas na demonstração</span></footer>
      </main>
      <nav className="mobile-dock" aria-label="Navegação rápida" style={dockStyle}>
        <span className="dock-lens" aria-hidden="true"><i/></span>
        {dockRoutes.map(([url,name,Icon])=>
          <a key={url} aria-current={path===url?'page':undefined} href={withContext(url)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(url)}}}>
            <span className="dock-icon"><Icon size={21} aria-hidden="true"/></span><span>{name}</span>
          </a>)}
        <button ref={menuToggleRef} aria-label="Abrir menu" aria-controls="menu-lateral" aria-expanded={mobile} className={!dockPaths.includes(path)&&route?'is-current':''} onClick={()=>setMobile(true)}>
          <span className="dock-icon"><Ellipsis size={22} aria-hidden="true"/></span><span>Mais</span>
        </button>
      </nav>
    </div>
  </div></DarkCharts.Provider>
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
