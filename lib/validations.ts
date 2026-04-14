import { z } from 'zod';

/**
 * Login validation schema
 */
export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少6个字符"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Product validation schema
 */
export const productSchema = z.object({
  slug: z.string()
    .min(1, "Slug不能为空")
    .max(100, "Slug最多100个字符")
    .regex(/^[a-z0-9-]+$/, "Slug只能包含小写字母、数字和连字符"),
  name: z.string()
    .min(1, "名称不能为空")
    .max(200, "名称最多200个字符"),
  intro: z.string()
    .max(500, "简介最多500个字符")
    .optional()
    .nullable(),
  price: z.number()
    .positive("价格必须大于0")
    .max(999999.99, "价格超出范围"),
  spec: z.string()
    .min(1, "规格不能为空")
    .max(100, "规格最多100个字符"),
  origin: z.string()
    .min(1, "产地不能为空")
    .max(100, "产地最多100个字符"),
  flavor: z.array(z.string())
    .max(10, "风味标签最多10个"),
  categoryId: z.string()
    .min(1, "请选择分类"),
  image: z.string()
    .min(1, "请上传图片"),
  sortOrder: z.number()
    .int()
    .min(0)
    .max(9999)
    .optional()
    .default(0),
  published: z.boolean().optional().default(true),
});

export type ProductInput = z.infer<typeof productSchema>;

/**
 * Category validation schema
 */
export const categorySchema = z.object({
  id: z.string()
    .min(1, "ID不能为空")
    .max(50, "ID最多50个字符"),
  name: z.string()
    .min(1, "名称不能为空")
    .max(100, "名称最多100个字符"),
  nameEn: z.string()
    .min(1, "英文名不能为空")
    .max(100, "英文名最多100个字符"),
  sortOrder: z.number()
    .int()
    .min(0)
    .max(9999)
    .optional()
    .default(0),
});

export type CategoryInput = z.infer<typeof categorySchema>;

/**
 * Subscription validation schema
 */
export const subscriptionSchema = z.object({
  name: z.string()
    .max(100, "姓名最多100个字符")
    .optional()
    .nullable(),
  email: z.string()
    .email("请输入有效的邮箱地址")
    .max(200, "邮箱最多200个字符")
    .optional()
    .nullable()
    .or(z.literal('')),
  phone: z.string()
    .max(50, "电话最多50个字符")
    .optional()
    .nullable(),
  note: z.string()
    .max(1000, "备注最多1000个字符")
    .optional()
    .nullable(),
});

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;

/**
 * Cart item validation schema
 */
export const cartItemSchema = z.object({
  productId: z.string().min(1, "请选择商品"),
  quantity: z.number()
    .int()
    .min(1, "数量至少为1")
    .max(99, "数量最多99"),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;

/**
 * Review validation schema
 */
export const reviewSchema = z.object({
  productId: z.string().min(1, "商品ID不能为空"),
  rating: z.number()
    .int()
    .min(1, "评分最低为1星")
    .max(5, "评分最高为5星"),
  name: z.string()
    .min(1, "请输入您的称呼")
    .max(50, "称呼最多50个字符"),
  content: z.string()
    .max(1000, "评论内容最多1000个字符")
    .optional()
    .nullable(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

/**
 * Search params validation schema
 */
export const searchParamsSchema = z.object({
  query: z.string().max(200).optional(),
  categoryId: z.string().optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().nonnegative().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'name', 'newest']).optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export type SearchParams = z.infer<typeof searchParamsSchema>;
