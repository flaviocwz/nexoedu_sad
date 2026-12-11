import {createContext,useEffect,useState} from 'react'

export const themes = ['Sistema','Claro','Escuro'] as const
type Theme = typeof themes[number]
const storageKey='nexoedu-tema-movel'

export const DarkCharts = createContext(false)

function readTheme():Theme {
  try {
    const value=localStorage.getItem(storageKey)
    return themes.find(theme=>theme===value)??'Sistema'
  } catch {
    return 'Sistema'
  }
}

function useMediaPreference(query:string) {
  const [matches,setMatches]=useState(()=>window.matchMedia(query).matches)
  useEffect(()=>{
    const media=window.matchMedia(query)
    const update=()=>setMatches(media.matches)
    update()
    media.addEventListener('change',update)
    return ()=>media.removeEventListener('change',update)
  },[query])
  return matches
}

export function useMobileTheme(){
  const [theme,setTheme]=useState(readTheme)
  const prefersDark=useMediaPreference('(prefers-color-scheme: dark)')
  const isMobile=useMediaPreference('screen and (max-width: 770px)')
  const dark=theme==='Escuro'||(theme==='Sistema'&&prefersDark)
  useEffect(()=>{
    const meta=document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content',dark&&isMobile?'#0c1722':'#eef5fb')
  },[dark,isMobile])
  const choose=(value:string)=>{
    const chosen=themes.find(theme=>theme===value)
    if(!chosen)return
    setTheme(chosen)
    try {
      localStorage.setItem(storageKey,chosen)
    } catch {
      // O tema ainda pode ser usado durante a sessão.
    }
  }
  return {theme,dark,darkCharts:dark&&isMobile,choose}
}
