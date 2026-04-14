import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import data from "../data/products.json";

const prisma = new PrismaClient();

async function main() {
  const categories = (data as { categories: { id: string; name: string; nameEn: string; sortOrder: number }[] })
    .categories;
  const products = (data as {
    products: {
      slug: string;
      name: string;
      intro: string;
      price: number;
      spec: string;
      origin: string;
      flavor: string[];
      categoryId: string;
      image: string;
      sortOrder: number;
    }[];
  }).products;

  for (const c of categories) {
    await prisma.category.upsert({
      where: { id: c.id },
      create: c,
      update: { name: c.name, nameEn: c.nameEn, sortOrder: c.sortOrder },
    });
  }

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        name: p.name,
        intro: p.intro,
        price: p.price,
        spec: p.spec,
        origin: p.origin,
        flavor: JSON.stringify(p.flavor),
        categoryId: p.categoryId,
        image: p.image,
        sortOrder: p.sortOrder,
      },
      update: {
        name: p.name,
        intro: p.intro,
        price: p.price,
        spec: p.spec,
        origin: p.origin,
        flavor: JSON.stringify(p.flavor),
        categoryId: p.categoryId,
        image: p.image,
        sortOrder: p.sortOrder,
      },
    });
  }

  const email = process.env.ADMIN_EMAIL || "admin@threebro.coffee";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.admin.upsert({
    where: { email },
    create: { email, passwordHash, name: "Admin" },
    update: { passwordHash },
  });

  console.log("Seed done. Admin login:", email, "| Password: (env ADMIN_PASSWORD or admin123)");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
