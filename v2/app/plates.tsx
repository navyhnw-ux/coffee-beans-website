"use client";
import { useRef, useState } from "react";
import type { Bean } from "./catalog";
import type { Coffee } from "./season";

export function Cover({ bean, slot = 0, describe = false }: {
  bean: Bean; slot?: number; describe?: boolean;
}) {
  const src = bean.images[slot];
  const pack = src.startsWith("/atelier/") && src.endsWith("/pack.webp");
  const [broken, setBroken] = useState("");
  const archive = bean.archive?.[slot];
  const fallback = slot === 1 ? "/beans-macro.webp" : "/cupping.webp";
  const failed = broken === src;
  return (
    <img
      loading="lazy"
      src={failed ? archive || fallback : src}
      srcSet={pack && !failed ? src.replace("pack.webp", "small.webp") + " 540w, " + src + " 1080w" : undefined}
      sizes={pack && !failed ? "(max-width: 760px) 92vw, 45vw" : undefined}
      alt={describe ? bean.name + " · " + (failed ? "档案示意" : "包装") : ""}
      onError={(e) => {
        if (!failed) setBroken(src);
        else if (!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src = fallback;
      }}
    />
  );
}

export function Plates({ item, remote }: { item: Coffee; remote?: string[] }) {
  const [index, choose] = useState(0);
  const [failed, fail] = useState<string[]>([]);
  const [zoom, magnify] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const box = item.menu.productId === "blind_box";
  const folder = "/atelier/" + item.menu.productId + "/";
  const labels = ["包装", box ? "盒内组合" : "风味笔记", box ? "四款风味" : "烘焙度", "饮用建议", "冲煮参数", "工作室"];
  const source = remote?.length === 6 && !failed.includes("os") ? "os"
    : !failed.includes("local") ? "local" : "archive";
  const photos = source === "os" ? remote! : source === "local"
    ? labels.map((_, i) => folder + "0" + (i + 1) + ".webp")
    : item.archive ?? item.images;
  const selected = index % photos.length;
  const title = source === "archive" ? "档案示意" : source === "os" ? "商品图" : labels[selected];
  function move(step: number) {
    choose((selected + step + photos.length) % photos.length);
    magnify(false);
    dialog.current?.scrollTo(0, 0);
  }
  function onError(e: React.SyntheticEvent<HTMLImageElement>) {
    if (source === "archive") {
      if (!e.currentTarget.src.endsWith("/cupping.webp")) e.currentTarget.src = "/cupping.webp";
      return;
    }
    fail((prev) => prev.includes(source) ? prev : [...prev, source]);
  }
  const full = (
    <img className="ccMainPhoto" key={photos[selected]} onError={onError}
      src={photos[selected]} alt={item.name + " · " + title} />
  );
  return (
    <div className="ccPlates" onKeyDown={(e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(e.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <button className="ccEnlarge" aria-label={"放大查看" + title} onClick={() => dialog.current?.showModal()}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.current.x;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - start.current.y) * 1.5) {
            e.preventDefault();
            move(dx < 0 ? 1 : -1);
          }
          start.current = null;
        }}>
        {full}
      </button>
      <div className="ccPlateBar">
        <span aria-live="polite">0{selected + 1} / 0{photos.length}　{title}</span>
        <button onClick={() => dialog.current?.showModal()}>放大查看 ↗</button>
      </div>
      <div className="ccThumbs">
        {photos.map((url, i) => (
          <button key={url} aria-label={"查看图片 " + (i + 1)}
            aria-pressed={selected === i} onClick={() => choose(i)}>
            <img onError={onError} src={source === "local" ? url.replace(".webp", "-thumb.webp") : url} alt="" />
          </button>
        ))}
      </div>
      <p className="ccNote">{source !== "local" ? "图片仅供参考，包装与净含量以所选规格为准。" :
        box ? "每盒 4 包，每包 18 g，豆款随机。" : "图示 227 g，净含量以所选规格为准。"}</p>
      <dialog ref={dialog} className="ccZoom" data-zoom={zoom} onClose={() => { magnify(false); dialog.current?.scrollTo(0, 0); }} aria-label={item.name + "图片大图"}>
        <div className="ccPlateBar">
          <button onClick={() => move(-1)}>上一张</button>
          <span aria-live="polite">{selected + 1} / {photos.length}</span>
          <button onClick={() => move(1)}>下一张</button>
          <button onClick={() => { magnify(!zoom); dialog.current?.scrollTo(0, 0); }}>{zoom ? "适宽" : "放大"}</button>
          <button onClick={() => dialog.current?.close()}>关闭 ×</button>
        </div>
        {full}
      </dialog>
    </div>
  );
}
