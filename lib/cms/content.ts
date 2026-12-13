import { z } from "zod";
import beanImages from "../../brand-preview/bean-image-map.json";

export const beanIds = Object.keys(beanImages.images);
export const navLabels = {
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
  beans: z.partialRecord(z.enum(beanIds), bean).optional(),
});

export type SiteContent = z.infer<typeof contentSchema>;
