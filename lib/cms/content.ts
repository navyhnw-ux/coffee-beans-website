import { z } from "zod";
import beanImages from "../../brand-preview/bean-image-map.json";

export const beanIds = [...Object.keys(beanImages.images), "kitano", "blind-box"];
export const navLabels = {
  "trace": "批次溯源",
  "compare": "风味对比",
  "index.html": "首页",
  "coffee.html": "咖啡豆",
  "index.html#flavor": "风味探索",
  "roastery.html": "烘焙",
  "studio.html": "工作室",
  "wholesale.html": "商业合作",
  "os.html": "Coffee OS",
  "membership.html": "软件会员",
  "studio.html#contact": "联系我们",
};
export const imageSlots = ["packaging", "beans", "cupping"] as const;

const shortText = z.string().trim().min(1).max(100);
const paragraph = z.string().trim().min(1).max(500);
const secureUrl = z.url({ protocol: /^https$/ }).max(600);
const imageUrl = z.union([
  secureUrl,
  z.string().max(250).regex(/^assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i),
]);
const bean = z.strictObject({
  listed: z.boolean().optional(),
  kind: z.enum(["单品", "拼配"]).optional(),
  origin: shortText.optional(),
  roast: shortText.optional(),
  brew: shortText.optional(),
  process: shortText.optional(),
  spec: shortText.optional(),
  price: z.int().positive().max(99999999).optional(),
  name: shortText.optional(),
  notes: z.array(shortText).max(12).optional(),
  packaging: imageUrl.optional(),
  beans: imageUrl.optional(),
  cupping: imageUrl.optional(),
});

export const contentSchema = z.strictObject({
  home: z.strictObject({
    title: shortText.optional(),
    description: paragraph.optional(),
    heroImage: imageUrl.optional(),
    heroVideo: secureUrl.refine(value=>{
      const url=new URL(value);
      return !url.port && !url.username && !url.password && !url.search && !url.hash && /\.(mp4|webm)$/i.test(url.pathname);
    },"请填写可公开访问的 HTTPS MP4 或 WebM 直链").optional(),
  }).optional(),
  os: z.strictObject({
    title: shortText.optional(),
    description: paragraph.optional(),
    demoDescription: paragraph.optional(),
    trialEnabled: z.boolean().optional(),
  }).optional(),
  contact: z.strictObject({
    description: paragraph.optional(),
    email: z.union([z.email().max(254), z.literal("")]).optional(),
    wechatUrl: z.union([secureUrl, z.literal("")]).optional(),
    xiaohongshuUrl: z.union([secureUrl, z.literal("")]).optional(),
  }).optional(),
  nav: z.partialRecord(z.enum(Object.keys(navLabels)), shortText).optional(),
  sections: z.partialRecord(z.enum(["lab", "trace", "journal", "wholesale", "studio"]),
    z.strictObject({ title: shortText.optional(), description: paragraph.optional(),
      image: imageUrl.optional(),
      entries: z.array(z.strictObject({ title: shortText, text: paragraph })).max(12).optional()
    })).optional(),
  beans: z.record(z.string().refine(id => beanIds.includes(id) || /^coffee-[a-z0-9][a-z0-9-]{0,39}$/.test(id)), bean)
    .superRefine((rows, ctx) => {
      if (Object.keys(rows).length > 120) ctx.addIssue({code:"custom", message:"最多 120 项"});
      for (const [id, item] of Object.entries(rows)) {
        if(item.price && !item.spec)ctx.addIssue({code:"custom",path:[id,"spec"],message:"请注明价格对应规格"});
        if (beanIds.includes(id)) continue;
        for(const key of ["name", "kind", ...imageSlots] as const) {
          if(!item[key])ctx.addIssue({code:"custom",path:[id,key],message:"新豆款需要名称、分类和三张图片"});
        }
      }
    }).optional(),
});

export type SiteContent = z.infer<typeof contentSchema>;
