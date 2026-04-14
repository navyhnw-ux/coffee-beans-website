"use client";

import { useState, useEffect } from "react";
import { StarRating } from "@/components/StarRating";
import { useToast } from "@/components/ui/Toast";

interface Review {
  id: string;
  rating: number;
  name: string;
  content: string | null;
  createdAt: string;
}

interface ReviewsData {
  reviews: Review[];
  stats: {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: Record<number, number>;
  };
}

interface ProductReviewsProps {
  productSlug: string;
}

export function ProductReviews({ productSlug }: ProductReviewsProps) {
  const [data, setData] = useState<ReviewsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const { showToast } = useToast();

  // Form state
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/products/${productSlug}/reviews`);
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast("error", "请输入您的称呼");
      return;
    }

    setFormLoading(true);
    try {
      const response = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, name, content: content || null }),
      });

      if (response.ok) {
        showToast("success", "评论已提交，等待审核");
        setShowForm(false);
        setName("");
        setContent("");
        setRating(5);
      } else {
        const error = await response.json();
        showToast("error", error.error || "提交失败");
      }
    } catch (error) {
      console.error(error);
      showToast("error", "提交评论失败");
    } finally {
      setFormLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="py-8">
        <div className="h-6 w-24 bg-sand/40 animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="py-8 border-t border-sand/60">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-display font-semibold text-espresso">
          用户评价
          {data?.stats.totalReviews ? ` (${data.stats.totalReviews})` : ""}
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-espresso hover:underline"
        >
          写评价
        </button>
      </div>

      {/* Review form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-sand/20 rounded-xl">
          <div className="mb-4">
            <label className="block text-sm font-medium text-roast mb-2">
              评分
            </label>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-roast mb-2">
              您的称呼 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-sand/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-espresso/20"
              placeholder="请输入您的称呼"
              maxLength={50}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-roast mb-2">
              评价内容（可选）
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2 border border-sand/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-espresso/20 resize-none"
              rows={4}
              placeholder="分享您对这款咖啡豆的感受..."
              maxLength={1000}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2 bg-espresso text-white rounded-lg hover:bg-bark transition disabled:opacity-50"
            >
              {formLoading ? "提交中..." : "提交评价"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 text-roast hover:text-espresso transition"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {/* Stats */}
      {data?.stats.totalReviews ? (
        <div className="mb-6 flex items-center gap-6">
          <div className="text-center">
            <div className="text-3xl font-display font-bold text-espresso">
              {data.stats.averageRating.toFixed(1)}
            </div>
            <StarRating value={Math.round(data.stats.averageRating)} readonly size="sm" />
          </div>
          <div className="flex-1">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = data.stats.ratingDistribution[star] || 0;
              const percentage = (count / data.stats.totalReviews) * 100;
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="w-3 text-roast">{star}</span>
                  <div className="flex-1 h-2 bg-sand/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-xs text-roast/70">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Reviews list */}
      {data?.reviews.length ? (
        <div className="space-y-6">
          {data.reviews.map((review) => (
            <div key={review.id} className="border-b border-sand/40 pb-6 last:border-0">
              <div className="flex items-center gap-3 mb-2">
                <StarRating value={review.rating} readonly size="sm" />
                <span className="font-medium text-espresso">{review.name}</span>
                <span className="text-xs text-roast/60">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              {review.content && (
                <p className="text-roast leading-relaxed">{review.content}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-roast/70 text-center py-8">
          暂无评价，成为第一个评价的用户吧！
        </p>
      )}
    </div>
  );
}
