const confirmed = "待确认供应";
const candidate = "选品中";
const source = (slug, name, kind, roast, origin, sizes, media) =>
  ({ slug, name, kind, roast, origin, sizes, media, status: confirmed });
const selection = (slug, name, kind, origin, direction) =>
  ({ slug, name, kind, origin, direction, status: candidate });

export const beans = [
  source("ethiopia-sidama", "应季 · 埃塞西达摩", "单品", "中浅烘", "埃塞俄比亚 · 西达摩", [[227, 58.8], [454, 84], [908, 138]]),
  { ...source("yirgacheffe", "应季 · 埃塞耶加雪菲", "单品", "浅烘焙", "埃塞俄比亚 · 盖德奥产区", [[227, 58.8], [454, 84], [908, 135]], "bean-01-yirgacheffe.webp"),
    flavor: ["茉莉花", "柠檬柑橘", "伯爵红茶"], profile: ["花香", "果香"], methods: ["手冲"], process: "水洗" },
  source("spark-blend", "经典 · 星火拼配", "拼配", "标准深烘", "", [[227, 52.8], [454, 76.5], [908, 125]]),
  source("kitano-blend", "精品 · 北野拼配", "拼配", "黄金中烘", "", [[227, 52.8], [454, 76.5], [908, 125]]),
  source("rock-blend-1", "经济 · 岩石拼配 1", "拼配", "中深烘", "", [[227, 45.8], [454, 66], [908, 108]]),
  source("rock-blend-2", "经济 · 岩石拼配 2", "拼配", "中深烘", "", [[227, 45.8], [454, 66], [908, 108]]),
  selection("morning-blend", "晨光拼配", "拼配", "", { flavor: ["果香", "清甜"], profile: ["果香"], methods: ["黑咖啡"] }),
  selection("deep-alley-blend", "深巷拼配", "拼配", "", { flavor: ["可可", "坚果"], profile: ["巧克力", "坚果"], methods: ["意式", "奶咖"] }),
  selection("kenya-nyeri", "肯尼亚涅里", "单品", "肯尼亚 · 涅里"),
  selection("rwanda-nyamasheke", "卢旺达尼亚马谢凯", "单品", "卢旺达 · 尼亚马谢凯"),
  selection("colombia-huila", "哥伦比亚乌伊拉", "单品", "哥伦比亚 · 乌伊拉"),
  selection("guatemala-antigua", "危地马拉安提瓜", "单品", "危地马拉 · 安提瓜"),
  selection("costarica-tarrazu", "哥斯达黎加塔拉珠", "单品", "哥斯达黎加 · 塔拉珠"),
  selection("brazil-cerrado", "巴西喜拉多", "单品", "巴西 · 喜拉多"),
  selection("indonesia-sumatra", "印度尼西亚苏门答腊", "单品", "印度尼西亚 · 苏门答腊"),
  selection("china-baoshan", "中国云南保山", "单品", "中国 · 云南保山"),
];

export const featured = beans[0];
export const blindBox = {
  name: "风味盲盒", spec: "18g × 4 包随机", status: confirmed,
  description: "从当日烘焙的咖啡中随机搭配四包，每包 18 克。",
};
export const beanUrl = (bean) => "/gallery/bean.html?bean=" + encodeURIComponent(bean.slug);
export const mediaUrl = (file) => "/gallery/media/" + file;
