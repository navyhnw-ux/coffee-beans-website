"use client";
import {useEffect,useRef,useState} from "react"
import type { SiteContent } from "@/lib/cms/content"
const pages={"":"首页","coffee/":"本季豆单","archive/":"历史豆单及新增豆款","roast-lab/":"实验室","journal/":"日志","trace/":"溯源","wholesale/":"合作","os/":"Coffee OS"}
export function DraftPreview({content,dirty}:{content:SiteContent;dirty:boolean}){
const [origin,set]=useState(""),[path,select]=useState("coffee/"),[open,toggle]=useState(false)
const frame=useRef<HTMLIFrameElement>(null)
useEffect(()=>{
 const target=location.hostname==="127.0.0.1"?"http://127.0.0.1:47302":"https://tbcoffeeos.com"
 set(target)
 function relay(e:MessageEvent){
 if(e.origin===target&&e.source===frame.current?.contentWindow&&e.data==="atelier-ready")
 frame.current?.contentWindow?.postMessage({type:"atelier-preview",content},target)
 }
 window.addEventListener("message",relay)
 return ()=>window.removeEventListener("message",relay)
},[content])
return <div className="min-w-0 space-y-3">
<button type="button" className="underline" onClick={()=>toggle(!open)}>{open?"关闭预览":"预览 V2 已保存草稿"}</button>
{open&&origin&&<>
{dirty&&<p>未保存的修改尚未包含在预览内。</p>}
<select className="block max-w-full" aria-label="预览页面" onChange={e=>select(e.target.value)} value={path}>{Object.entries(pages).map(([k,v])=><option key={k} value={k}>{v}</option>)}
{Object.keys(content.beans??{}).map(id=><option key={id} value={id.startsWith("coffee-")?"bean/?id="+id:"product/"+id+"/"}>{content.beans?.[id]?.name||id}</option>)}</select>
<iframe title="V2 已保存草稿" key={path} className="w-full h-[70vh] bg-white" ref={frame} src={origin+"/"+path+"#draft"} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer"/>
</>}
</div>
}
