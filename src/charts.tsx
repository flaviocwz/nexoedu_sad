import {useEffect,useRef,useState} from 'react'
import * as echarts from 'echarts/core'
import {BarChart,LineChart,MapChart,PieChart} from 'echarts/charts'
import {GridComponent,LegendComponent,TooltipComponent,VisualMapComponent,AriaComponent} from 'echarts/components'
import {CanvasRenderer} from 'echarts/renderers'
import type {EChartsCoreOption} from 'echarts/core'
echarts.use([BarChart,LineChart,MapChart,PieChart,GridComponent,LegendComponent,TooltipComponent,VisualMapComponent,AriaComponent,CanvasRenderer])
export const colors = ['#115bb7','#0aaa83','#39a9e0','#7adcc7']
export const number = (value:number|null, digits=0) => value===null?'N/D':value.toLocaleString('pt-BR',{minimumFractionDigits:digits,maximumFractionDigits:digits})
export const pct = (value:number|null) => value===null?'N/D':number(value,1)+'%'
export function Chart({option,label,height=210,onSelect}:{option:EChartsCoreOption;label:string;height?:number;onSelect?:(name:string)=>void}) {
  const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReducedMotion(preference.matches)
    preference.addEventListener('change',update)
    return ()=>preference.removeEventListener('change',update)
  },[])
  const node = useRef<HTMLDivElement>(null)
  const instance = useRef<echarts.EChartsType|null>(null)
  useEffect(()=>{
    if (!node.current) return
    const chart = echarts.init(node.current)
    instance.current = chart
    const resize = new ResizeObserver(()=>chart.resize())
    resize.observe(node.current)
    return ()=>{resize.disconnect();chart.dispose();instance.current=null}
  },[])
  useEffect(()=>{
    instance.current?.setOption({animation:!reducedMotion,animationDuration:160,animationDurationUpdate:200,color:colors,textStyle:{fontFamily:'Inter, Arial, sans-serif',fontSize:11,color:'#536685'},aria:{enabled:true},...option},{replaceMerge:['series']})
    const click = (event:{name:string})=>onSelect?.(event.name)
    instance.current?.on('click',click)
    return ()=>{instance.current?.off('click',click)}
  },[option,onSelect,reducedMotion])
  return <div ref={node} role="img" aria-label={label} style={{height,width:'100%'}}/>
}
const axisStyle = {axisTick:{show:false},axisLine:{lineStyle:{color:'#dce6f1'}},axisLabel:{color:'#667893'}}
export function Lines({labels,series,unit='',height=212}:{labels:string[];series:{name:string;data:(number|null)[]}[];unit?:string;height?:number}) {
  return <Chart height={height} label={series.map(s=>s.name+': '+labels.map((l,i)=>l+' '+number(s.data[i],unit?1:0)+unit).join(', ')).join('. ')}
    option={{grid:{top:14,left:4,right:18,bottom:40,containLabel:true},legend:{bottom:0,icon:'circle',itemWidth:8,itemHeight:8,textStyle:{color:'#4b5b73'}},
      tooltip:{trigger:'axis',valueFormatter:(v:number)=>number(v,unit?1:0)+unit},
      xAxis:{type:'category',data:labels,boundaryGap:false,...axisStyle},
      yAxis:{type:'value',...axisStyle,splitNumber:4,splitLine:{lineStyle:{color:'#e9eff6',type:'dashed'}},axisLabel:{color:'#667893',formatter:(v:number)=>v>=1000?number(v/1000)+' mil':v+unit}},
      series:series.map(s=>({...s,id:s.name,type:'line',smooth:.25,symbol:'circle',symbolSize:7,lineStyle:{width:2.5},areaStyle:series.length===1?{opacity:.10}:undefined}))}}/>
}
export function Donut({items,center,caption}:{items:{name:string;value:number}[];center:string;caption:string}) {
  const total=items.reduce((s,i)=>s+i.value,0)
  return <div className="donut-wrap"><div className="donut-chart"><Chart height={166} label={items.map(i=>i.name+' '+number(i.value)).join(', ')}
    option={{tooltip:{trigger:'item',formatter:'{b}: {d}%'},series:[{id:'distribuicao',type:'pie',radius:['68%','91%'],data:total?items:[{name:'Sem dados',value:1,itemStyle:{color:'#e8eef5'}}],itemStyle:{borderColor:'#fff',borderWidth:3,borderRadius:5},label:{show:false}}]}}/>
    <div className="donut-center"><strong>{center}</strong><small>{caption}</small></div></div>
    <div className="legend-list">{items.map((item,i)=><div key={item.name}><span className="dot" style={{background:colors[i%colors.length]}}/><span>{item.name}</span><b>{pct(total?item.value*100/total:null)}</b></div>)}</div></div>
}
export function Bars({items,unit='%',onSelect}:{items:{name:string;value:number|null}[];unit?:string;onSelect?:(name:string)=>void}) {
  const max = Math.max(1,...items.map(item=>item.value??0))
  return <div className="bar-list">{items.map((item,i)=><div className="bar-item" key={item.name}>
    {onSelect?<button className="bar-name" onClick={()=>onSelect(item.name)}>{item.name}</button>:<span className="bar-name">{item.name}</span>}
    <span className="bar-track"><i style={{width:((item.value??0)/max*100)+'%',background:['#155fb7','#2285cd','#0e9cab','#0aad88','#4acfa2'][i%5]}}/></span>
    <b>{item.value===null?'N/D':number(item.value,unit?1:0)+unit}</b></div>)}</div>
}
let geometry:Promise<void>|undefined
export function BrazilMap({items,onSelect}:{items:{name:string;value:number|null}[];onSelect:(name:string)=>void}) {
  const node=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if (!node.current) return
    const chart=echarts.init(node.current)
    const resize=new ResizeObserver(()=>chart.resize())
    resize.observe(node.current)
    let disposed=false
    geometry ??= fetch('/brasil.geojson').then(response=>{
      if(!response.ok) throw new Error('Geometria indisponível')
      return response.json()
    }).then(json=>{echarts.registerMap('brasil',json)})
    void geometry.then(()=>{
      if(disposed) return
      chart.setOption({animation:false,tooltip:{trigger:'item',formatter:({name,value}:{name:string;value:number})=>name+' · '+(Number.isFinite(value)?pct(value):'Sem dados no recorte')},
        visualMap:{min:0,max:20,show:false,inRange:{color:['#a4ead4','#15a889','#178ab9','#104783']}},
        series:[{type:'map',map:'brasil',layoutCenter:['50%','51%'],layoutSize:'98%',data:items.filter(i=>i.value!==null),itemStyle:{areaColor:'#e3ecf6',borderColor:'#fff',borderWidth:1},emphasis:{itemStyle:{areaColor:'#29bda4'},label:{show:true}}}]})
      chart.on('click',event=>{if(items.some(i=>i.name===event.name && i.value!==null))onSelect(event.name)})
    }).catch(()=>{if(!disposed && node.current) node.current.textContent='Mapa indisponível. Consulte a tabela por UF.'})
    return ()=>{disposed=true;resize.disconnect();chart.dispose()}
  },[items,onSelect])
  return <div ref={node} className="map" role="img" aria-label="Mapa de evasão por UF. Os valores e a seleção estão disponíveis na tabela."/>
}
