import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const list = await prisma.subscription.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-espresso">
        订阅联系人
      </h1>
      <p className="text-sm text-roast/80">
        最近的 200 条订阅记录，仅供内部查看。
      </p>
      {list.length === 0 ? (
        <p className="text-sm text-roast/70">暂时还没有订阅记录。</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand/60 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-sand/40 text-roast/70">
              <tr>
                <th className="px-4 py-2 font-medium">时间</th>
                <th className="px-4 py-2 font-medium">称呼</th>
                <th className="px-4 py-2 font-medium">邮箱</th>
                <th className="px-4 py-2 font-medium">手机</th>
                <th className="px-4 py-2 font-medium">备注</th>
              </tr>
            </thead>
            <tbody>
              {list.map((item) => (
                <tr key={item.id} className="border-t border-sand/40">
                  <td className="px-4 py-2 text-xs text-roast/70">
                    {item.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-4 py-2">{item.name || "—"}</td>
                  <td className="px-4 py-2">{item.email || "—"}</td>
                  <td className="px-4 py-2">{item.phone || "—"}</td>
                  <td className="px-4 py-2 max-w-xs truncate" title={item.note || ""}>
                    {item.note || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

