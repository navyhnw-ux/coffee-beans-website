function finite(n,label,min,max){if(typeof n!=="number"||!Number.isFinite(n)||n<min||n>max)throw new RangeError(label+" 超出范围");return n}

function brew(dose,ratio,tds,beverage){finite(dose,"粉量",1,200);finite(ratio,"水粉比",1,30);const water=dose*ratio;let extraction=null;if(tds!=null||beverage!=null){finite(tds,"TDS%",0,30);finite(beverage,"饮品重量",1,water+0.001);extraction=beverage*tds/dose;}return {water,extraction}}

function roast(green,roasted,total,firstCrack,yellow){finite(green,"生豆重量",1,100000);finite(roasted,"熟豆重量",1,green);finite(total,"总时长",1,7200);if(firstCrack!=null)finite(firstCrack,"一爆",0,total);if(yellow!=null)finite(yellow,"转黄",0,firstCrack??total);return {loss:(green-roasted)/green*100,development:firstCrack==null?null:total-firstCrack,dtr:firstCrack==null?null:(total-firstCrack)/total*100,drying:yellow==null?null:yellow/total*100,maillard:yellow==null||firstCrack==null?null:(firstCrack-yellow)/total*100}}

function parseCurve(csv){if(typeof csv!=="string"||csv.length>2097152)throw new Error("CSV文本过大或格式错误");const lines=csv.trim().split(/\r?\n/).filter(x=>x.trim());if(lines.length<3||lines.length>10001)throw new Error("需要2–10000条采样");const head=lines.shift().replace(/^\uFEFF/,"").trim().toLowerCase().split(",").map(x=>x.trim());if(head.join(",")!=="time_s,bt"&&head.join(",")!=="time_s,bt,et")throw new Error("CSV表头须为 time_s,bt 或 time_s,bt,et");let prev=-1;return lines.map((line,i)=>{const fields=line.split(",").map(x=>x.trim());if(fields.length!==head.length||fields.some(x=>x===""))throw new Error("第"+(i+2)+"行缺失字段");if(fields.some(x=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)))throw new Error("第"+(i+2)+"行不是十进制数字");const [t,bt,et]=fields.map(Number);finite(t,"时间（秒）",0,7200);finite(bt,"BT（°C）",-20,350);if(head.length===3)finite(et,"ET（°C）",-20,600);if(t<=prev)throw new Error("时间必须严格递增");prev=t;return {t,bt,et:et??null}})}

function rates(points,windowSeconds=30){finite(windowSeconds,"RoR窗口",5,120);let start=0;return points.map((p,i)=>{while(start+1<i&&points[start+1].t<=p.t-windowSeconds)start++;if(i===0||p.t-points[start].t<windowSeconds)return {...p,ror:null};const a=points[start],b=points[start+1];const t0=p.t-windowSeconds;const bt0=a.bt+(b.bt-a.bt)*(t0-a.t)/(b.t-a.t);return {...p,ror:(p.bt-bt0)*60/windowSeconds}})}

function curveSummary(points){let maxGap=0;for(let i=1;i<points.length;i++)maxGap=Math.max(maxGap,points[i].t-points[i-1].t);return {samples:points.length,duration:points.at(-1).t-points[0].t,maxGap,first:points[0].bt,last:points.at(-1).bt}}
export {brew, roast, parseCurve, rates, curveSummary};

export function compareCurves(first, second, windowSeconds=30) {
  const a=rates(first,windowSeconds), b=rates(second,windowSeconds);
  const summarize=p=>{const s=curveSummary(p);const valid=p.filter(v=>v.ror!==null);return {...s,peakRoR:valid.length?Math.max(...valid.map(v=>v.ror)):null,negativeRoR:valid.filter(v=>v.ror<0).length}};
  const left=summarize(a),right=summarize(b);
  return {left,right,durationDelta:right.duration-left.duration,dropDelta:right.last-left.last};
}

export function brewRecipe({mode,dose,ratio,tds=null,beverage=null,icePercent=null}) {
  if(!['filter','espresso','iced'].includes(mode))throw Error('未知冲煮模式');
  if(mode==='espresso'){
    finite(dose,'粉量',1,200);finite(ratio,'出液粉比',0.5,10);
    const yieldTarget=dose*ratio;
    let extraction=null;
    if(tds!=null||beverage!=null){finite(tds,'TDS%',0,30);finite(beverage,'实测出液量',1,2000);extraction=beverage*tds/dose}
    return {mode,yieldTarget,extraction};
  }
  const result=brew(dose,ratio,tds,beverage);
  if(mode==='iced'){
    finite(icePercent,'冰占总水量百分比',0,80);
    const ice=result.water*icePercent/100;
    return {mode,...result,ice,hotWater:result.water-ice};
  }
  return {mode,...result};
}
