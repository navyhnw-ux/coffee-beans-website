"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { beanIds, navLabels, type SiteContent } from "@/lib/cms/content";
import { DraftPreview } from "./draft-preview";
import beanImages from "../../brand-preview/bean-image-map.json";

const cmsHeaders = { "Content-Type": "application/json", "X-Website-Cms": "1" };
const inputStyle = "w-full rounded-md border border-stone-400 bg-white px-3 py-2 text-stone-900";
const buttonStyle = "rounded-md bg-espresso px-4 py-2 font-medium text-white disabled:opacity-50";
const outlineStyle = "rounded-md border border-stone-400 px-4 py-2 font-medium disabled:opacity-50";
const eventNames = { save: "保存草稿", publish: "发布", rollback: "回滚" };

type Account = { email: string; role: "editor" | "publisher" };
type Audit = { id: string; action: keyof typeof eventNames; revisionId: string; actorEmail: string; createdAt: string };
type Dashboard = {
  editor: Account;
  state: { version: number; draftId: string | null; publishedId: string | null };
  draft: { id: string; content: SiteContent } | null;
  audit: Audit[];
};

class SessionExpired extends Error {}

async function request<T>(url: string, options?: RequestInit) {
  const response = await fetch(url, { cache: "no-store", ...options });
  const payload = await response.json().catch(() => ({}));
  if (response.status === 401 && !options) return null;
  if (response.status === 401 && url === "/api/cms") throw new SessionExpired("会话已失效，请重新登录。");
  if (!response.ok) {
    const fields = payload.fields?.length ? "（" + payload.fields.join("、") + "）" : "";
    throw new Error((payload.error ?? "请求失败，请重试") + fields);
  }
  return payload as T;
}

function Field({ label, name, value, placeholder, type = "text" }: {
  label: string;
  name: string;
  value?: string;
  placeholder?: string;
  type?: "text" | "email";
}) {
  return <label className="grid gap-1 text-sm font-medium">
    {label}
    <input className={inputStyle} defaultValue={value} name={name} placeholder={placeholder} type={type} maxLength={600} />
  </label>;
}

function readDraft(form: HTMLFormElement): SiteContent {
  const fields = new FormData(form);
  function value(name: string) {
    return String(fields.get(name) ?? "").trim();
  }
  const home = {
    title: value("home-title") || undefined,
    description: value("home-description") || undefined,
    heroImage: value("home-image") || undefined,
    heroVideo: value("home-video") || undefined,
  };
  const os = {
    title: value("os-title") || undefined,
    description: value("os-description") || undefined,
    demoDescription: value("os-demo") || undefined,
    trialEnabled: fields.has("os-trial-enabled"),
  };
  const contact = {
    description: value("contact-description") || undefined,
    email: value("contact-email"),
    wechatUrl: value("contact-wechat"),
    xiaohongshuUrl: value("contact-xiaohongshu"),
  };
  const nav = Object.fromEntries(
    Object.keys(navLabels).map(href => [href, value("nav-" + href)]).filter(([, label]) => label),
  );
  const ids = fields.getAll("bean-id").map(String);
  if(new Set(ids).size!==ids.length)throw Error("豆款编号不能重复");
  const beans = Object.fromEntries(ids.flatMap(id => {
    const name = value(id + "-name");
    const notes = value(id + "-notes").split("、").map(note => note.trim()).filter(Boolean);
    const packaging = value(id + "-packaging");
    const beans = value(id + "-beans");
    const cupping = value(id + "-cupping");
    const details=Object.fromEntries(["origin","spec","roast","process","brew","kind"].map(key=>[key,value(id+"-"+key)]).filter(([,v])=>v))
    const price=value(id+"-price")
    const hidden=fields.has(id+"-hidden")
    if (!name && !notes.length && !packaging && !beans && !cupping && !price && !hidden && !Object.keys(details).length && beanIds.includes(id)) return [];
    return [[id, {
      ...details, listed:hidden?false:undefined, price:price?Math.round(Number(price)*100):undefined,
      name: name || undefined,
      notes: notes.length ? notes : undefined,
      packaging: packaging || undefined,
      beans: beans || undefined,
      cupping: cupping || undefined,
    }]];
  }));
  const sections=Object.fromEntries(Object.keys(chapters).map(key=>{
    const entries=value(key+"-entries").split("\n").filter(Boolean).map(line=>{
      const [title,...body]=line.split("｜")
      return {title,text:body.join("｜")}
    })
    return [key,{title:value(key+"-title")||undefined,description:value(key+"-description")||undefined,image:value(key+"-image")||undefined,entries:entries.length?entries:undefined}]
  }))
  return { home, os, contact, nav, beans, sections };
}

const chapters={studio:"工作室空间与筹备记录",lab:"烘焙实验室",trace:"溯源说明",journal:"工作室日志",wholesale:"商业合作"}
function DraftFields({ content }: { content: SiteContent }) {
  const [ids,changeIds]=useState(()=>Array.from(new Set([...beanIds,...Object.keys(content.beans??{})])))
  const [slug,edit]=useState("")
  const nextId="coffee-"+slug
  return <>
    <fieldset className="grid gap-4 rounded-lg border border-sand p-4 sm:grid-cols-2">
      <legend className="px-2 font-semibold">首页</legend>
      <Field label="主标题" name="home-title" value={content.home?.title} />
      <Field label="首屏简介" name="home-description" value={content.home?.description} />
      <Field label="首屏视频（公开 HTTPS MP4 或 WebM，不带查询参数）" name="home-video" value={content.home?.heroVideo} />
      <Field label="首图" name="home-image" value={content.home?.heroImage} placeholder="assets/v4/concept/hero-green.webp 或 HTTPS 图片地址" />
    </fieldset>
    <fieldset className="grid gap-4 rounded-lg border border-sand p-4 sm:grid-cols-2">
      <legend className="px-2 font-semibold">Coffee OS</legend>
      <Field label="主标题" name="os-title" value={content.os?.title} />
      <Field label="首屏简介" name="os-description" value={content.os?.description} />
      <Field label="三端演示说明" name="os-demo" value={content.os?.demoDescription} />
      <label className="flex items-center gap-2">
        <input type="checkbox" name="os-trial-enabled" defaultChecked={content.os?.trialEnabled} />
        显示 Coffee OS 入驻申请入口
      </label>
    </fieldset>
    <fieldset className="grid gap-4 rounded-lg border border-sand p-4 sm:grid-cols-2">
      <legend className="px-2 font-semibold">联系方式</legend>
      <Field label="联系说明" name="contact-description" value={content.contact?.description} />
      <Field label="邮箱" name="contact-email" type="email" value={content.contact?.email} />
      <Field label="微信地址" name="contact-wechat" value={content.contact?.wechatUrl} placeholder="HTTPS 链接" />
      <Field label="小红书地址" name="contact-xiaohongshu" value={content.contact?.xiaohongshuUrl} placeholder="HTTPS 链接" />
    </fieldset>
    <fieldset className="grid gap-4 rounded-lg border border-sand p-4 sm:grid-cols-2">
      <legend className="px-2 font-semibold">导航名称</legend>
      {Object.entries(navLabels).map(([href, name]) =>
        <Field key={href} label={name} name={"nav-" + href} value={content.nav?.[href]} placeholder={name} />)}
    </fieldset>
    <fieldset className="grid gap-3 rounded-lg border border-sand p-4">
      <legend className="px-2 font-semibold">豆单和图片</legend>
      <div className="flex flex-wrap gap-2"><label className="min-w-0">新豆款编号（固定前缀 coffee-）
      <input type="text" className={inputStyle} placeholder="英文小写、数字、连字符" maxLength={40} value={slug} onChange={e=>edit(e.target.value.trim())}/></label>
      <button type="button" disabled={!/^[a-z0-9][a-z0-9-]*$/.test(slug)||ids.includes(nextId)||ids.length>=120} className={buttonStyle} onClick={()=>{changeIds([nextId,...ids]);edit("")}}>新增豆款</button></div>
      <p>新豆款需填名称、分类与三张图片。下架保留档案。公开售价需同时填写规格。</p>
      {ids.map(id => {
        const bean = content.beans?.[id];
        const images = beanImages.images[id as keyof typeof beanImages.images];
        return <details key={id} className="rounded-md border border-sand bg-white p-3">
          <summary className="cursor-pointer font-medium break-all">{bean?.name ?? id} {bean?.listed===false?"· 已下架":""}</summary>
          <input type="hidden" name="bean-id" value={id}/>
          <label><input type="checkbox" name={id+"-hidden"} defaultChecked={bean?.listed===false}/> 从公开豆单下架</label>
          {!beanIds.includes(id)&&!bean&&<button type="button" className={outlineStyle} onClick={()=>changeIds(ids.filter(k=>k!==id))}>取消新增</button>}
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label>分类<select className={inputStyle} name={id+"-kind"} defaultValue={bean?.kind??""} required={!beanIds.includes(id)}><option value="">沿用原分类</option><option>单品</option><option>拼配</option></select></label>
            {([["origin","产区"],["roast","烘焙度"],["process","处理法"],["brew","冲煮方式"],["spec","销售规格"]] as const).map(([k,label])=><Field key={k} label={label} name={id+"-"+k} value={bean?.[k]}/>)}
            <label>公开售价（元）<input className={inputStyle} name={id+"-price"} type="number" min="0.01" step="0.01" max="999999.99" defaultValue={bean?.price?bean.price/100:""}/></label>
            <Field label="豆款名称" name={id + "-name"} value={bean?.name} />
            <Field label="风味（用顿号分隔）" name={id + "-notes"} value={bean?.notes?.join("、")} />
            <Field label="包装图" name={id + "-packaging"} value={bean?.packaging} placeholder={images?"assets/" + images.packaging:"HTTPS 图片地址"} />
            <Field label="熟豆图" name={id + "-beans"} value={bean?.beans} placeholder={images?"assets/" + images.beans:"HTTPS 图片地址"} />
            <Field label="杯测图" name={id + "-cupping"} value={bean?.cupping} placeholder={images?"assets/" + images.cupping:"HTTPS 图片地址"} />
          </div>
        </details>;
      })}
    </fieldset>
    {(Object.keys(chapters) as Array<keyof typeof chapters>).map(k=>{
      const section=content.sections?.[k]
      return <fieldset key={k} className="grid gap-3 rounded-lg border border-sand p-4"><legend>{chapters[k]}</legend>
      <Field label="栏目标题" name={k+"-title"} value={section?.title}/>
      <Field label="简介" name={k+"-description"} value={section?.description}/>
      <Field label="配图" name={k+"-image"} value={section?.image}/>
      <label>正文（每行一条，标题与正文用全角 ｜ 分隔）<textarea className={inputStyle} name={k+"-entries"} rows={4} defaultValue={section?.entries?.map(e=>e.title+"｜"+e.text).join("\n")}/></label></fieldset>
    })}
  </>;
}

function statusMessage(error: unknown) {
  return error instanceof Error ? error.message : "请求失败，请重试";
}

export function SiteEditor() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  const initialRead = useRef<Promise<Dashboard | null> | null>(null);
  const load = async () => {
    const current = await request<Dashboard>("/api/cms");
    if (!current) throw new SessionExpired("登录状态无效，请检查浏览器是否允许 Cookie 后重试。");
    setDashboard(current);
  };

  useEffect(() => {
    let active = true;
    initialRead.current ??= request<Dashboard>("/api/cms");
    initialRead.current.then(data => { if (active) setDashboard(data); })
      .catch(error => { if (active) { setFailed(true); setMessage(statusMessage(error)); } })
      .finally(() => {
        if (active) { initialRead.current = null; setLoading(false); }
      });
    return () => { active = false; };
  }, []);

  async function run(action: () => Promise<unknown>, success?: string) {
    if (pending.current) return;
    pending.current = true;
    setMessage("");
    setFailed(false);
    setBusy(true);
    try {
      await action();
      setMessage(success ?? "");
    } catch (error) {
      if (error instanceof SessionExpired) {
        setDashboard(null);
        setDirty(false);
      }
      setFailed(true);
      setMessage(statusMessage(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await request("/api/cms/auth", {
        method: "POST",
        headers: cmsHeaders,
        body: JSON.stringify(Object.fromEntries(form)),
      });
      await load();
    });
  }

  function change(body: object, success: string) {
    if (!dashboard) return;
    void run(async () => {
      await request("/api/cms", {
        method: "POST",
        headers: cmsHeaders,
        body: JSON.stringify({ version: dashboard.state.version, ...body }),
      });
      await load();
      setDirty(false);
    }, success);
  }

  const { state, draft, editor, audit } = dashboard ?? {};
  const publisher = editor?.role === "publisher";
  const previews = { "index.html": "首页", "coffee.html": "豆单", "studio.html#contact": "联系", "os.html": "Coffee OS", "membership.html": "软件会员" };

  return <section className="mx-auto max-w-5xl space-y-6 px-4 py-10 text-stone-900">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">官网内容管理</h1>
        {editor && <p className="mt-2 text-sm">{editor.email} · {publisher ? "发布人员" : "内容编辑"}</p>}
      </div>
      {editor && <button className={outlineStyle} disabled={busy} onClick={() => void run(async () => {
        await request("/api/cms/auth", { method: "DELETE", headers: cmsHeaders });
        setDashboard(null);
        setDirty(false);
      })}>退出登录</button>}
    </div>
    {message && <p role={failed ? "alert" : "status"} className={failed ? "text-red-800" : "text-green-800"}>{message}</p>}
    {loading && <p>正在读取状态…</p>}
    {!loading && !dashboard && <form onSubmit={login} className="grid max-w-sm gap-4">
      <label className="grid gap-1">邮箱<input name="email" type="email" autoComplete="username" required className={inputStyle} /></label>
      <label className="grid gap-1">密码<input name="password" type="password" autoComplete="current-password" required className={inputStyle} /></label>
      <button className={buttonStyle} disabled={busy}>登录官网 CMS</button>
    </form>}
    {state && audit && <>
      <div className="grid gap-3 rounded-lg bg-sand/30 p-4">
        <p>草稿版本 {state.draftId?.slice(-8) ?? "尚未保存"} · 已发布版本 {state.publishedId?.slice(-8) ?? "V3 内置内容"}</p>
        {draft&&<DraftPreview content={draft.content} dirty={dirty}/>}
        {state.draftId && <div className="flex flex-wrap gap-4">
          {Object.entries(previews).map(([path, label]) => {
            const [file, hash] = path.split("#");
            return <a key={path} className="underline" href={`/v3/${file}?cms-preview=1${hash ? "#" + hash : ""}`}
              target="_blank" rel="noopener noreferrer">旧版预览{label}</a>;
          })}
        </div>}
        <div className="flex flex-wrap gap-3">
          <button className={outlineStyle} disabled={busy} onClick={() => {
            if (dirty && !window.confirm("重新读取会清除尚未保存的更改。")) return;
            void run(async () => { await load(); setDirty(false); }, "已读取最新内容");
          }}>重新读取</button>
          {publisher && state.draftId && state.draftId !== state.publishedId &&
            <button className={buttonStyle} disabled={busy || dirty} onClick={() => {
              if (window.confirm("发布此草稿到官网？")) change({ action: "publish", revisionId: state.draftId }, "已发布");
            }}>发布草稿</button>}
        </div>
      </div>
      <form key={state.draftId ?? "empty"} onChange={() => setDirty(true)} className="space-y-5"
        onSubmit={event => {
          event.preventDefault();
          change({ action: "save", content: readDraft(event.currentTarget) }, "草稿已保存");
        }}>
        <p className="text-sm">文本与图片留空时沿用官网默认内容。微信和小红书链接留空时保留预设二维码。先保存，再预览。</p>
        <DraftFields content={draft?.content ?? {}} />
        <button className={buttonStyle} disabled={busy}>保存草稿</button>
      </form>
      <section aria-labelledby="cms-audit" className="space-y-3 border-t border-sand pt-6">
        <h2 id="cms-audit" className="font-display text-xl font-semibold">审计记录</h2>
        {audit.length === 0 && <p>暂无操作记录。</p>}
        <ul className="divide-y divide-sand">
          {audit.map(event => <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <span>{eventNames[event.action]} · {event.revisionId.slice(-8)} · {event.actorEmail} · <time dateTime={event.createdAt}>
              {new Date(event.createdAt).toLocaleString("zh-CN")}
            </time></span>
            {publisher && event.action === "publish" && event.revisionId !== state.publishedId &&
              <button className={outlineStyle} disabled={busy || dirty} onClick={() => {
                if (window.confirm("将官网回滚到此已发布版本？")) {
                  change({ action: "rollback", revisionId: event.revisionId }, "已回滚");
                }
              }}>回滚至此</button>}
          </li>)}
        </ul>
      </section>
    </>}
  </section>;
}
