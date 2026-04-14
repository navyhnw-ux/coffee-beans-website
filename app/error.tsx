"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold text-espresso">
          出错了
        </h2>
        <p className="mt-2 text-roast">
          {error.message || "发生了意外错误，请稍后再试"}
        </p>
        <div className="mt-6 flex gap-4 justify-center">
          <button
            onClick={reset}
            className="rounded-lg bg-espresso px-6 py-2.5 text-sm font-medium text-white hover:bg-bark transition"
          >
            重试
          </button>
        </div>
      </div>
    </div>
  );
}
