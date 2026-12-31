// Editorial groupings of documented tasting words. Never infer an intensity or a missing note.
export const families = [
  { id: "floral", name: "花香与茶", words: ["茉莉花", "伯爵红茶"] },
  { id: "citrus", name: "柑橘", words: ["柠檬柑橘", "柑橘", "柠檬"] },
  { id: "berry", name: "浆果与核果", words: ["莓果", "杏桃", "红色浆果", "乌梅", "黑布林"] },
  { id: "nuts", name: "坚果", words: ["坚果", "烤坚果", "榛果", "烤杏仁", "花生酱"] },
  { id: "caramel", name: "糖蜜", words: ["蜂蜜", "焦糖", "蜂蜜甜", "黄糖", "黑糖"] },
  { id: "chocolate", name: "巧克力", words: ["可可", "黑巧克力", "牛奶巧克力"] },
];
export function matchesFamily(notes: string[], family: string) {
  return (
    !family ||
    !!families
      .find((f) => f.id === family)
      ?.words.some((word) => notes.includes(word))
  );
}

// Only the approved seasonal blind box has this identity. Keep future categories intact.
export function menuKind(bean: { id: string; kind: string }) {
  return bean.id === "blind-box" ? "盲盒" : bean.kind;
}
