import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import AddProductButton from "./AddProductButton";
import ProductActions from "./ProductActions";

type ProductRow = {
  id: number;
  name: string;
  color: string | null;
  size: string | null;
  quantity: number;
  price: number | string;
  image_url: string | null;
  category_id: number | null;
  created_at: string;
  categories: { name: string } | null;
};

type CategoryRow = { id: number; name: string };

export default async function Home() {
  const supabase = createClient(await cookies());

  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, color, size, quantity, price, image_url, category_id, created_at, categories(name)",
      )
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("id, name").order("id"),
  ]);

  const products = (productsRes.data ?? []) as unknown as ProductRow[];
  const categories = (categoriesRes.data ?? []) as CategoryRow[];
  const errorMessage = productsRes.error?.message ?? categoriesRes.error?.message;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 p-8">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">의류 재고 대시보드</h1>
          <p className="text-sm text-zinc-500">
            Supabase 연결 확인용 페이지 — 등록된 카테고리/상품을 보여주고 새 상품을 추가/삭제할 수 있습니다.
          </p>
        </div>
        <AddProductButton categories={categories} />
      </header>

      {errorMessage && (
        <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          ⚠ Supabase 오류: {errorMessage}
        </div>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-medium">카테고리 ({categories.length})</h2>
        <ul className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <li
              key={c.id}
              className="rounded-full border px-3 py-1 text-sm"
            >
              {c.name}
              <span className="ml-1 text-zinc-400">#{c.id}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">
          상품 목록 ({products.length})
        </h2>
        {products.length === 0 ? (
          <p className="text-sm text-zinc-500">
            등록된 상품이 없습니다. 위 폼으로 추가해보세요.
          </p>
        ) : (
          <div className="overflow-x-auto rounded border">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left dark:bg-zinc-900">
                <tr>
                  <th className="p-2">이미지</th>
                  <th className="p-2">상품명</th>
                  <th className="p-2">카테고리</th>
                  <th className="p-2">색상</th>
                  <th className="p-2">사이즈</th>
                  <th className="p-2 text-right">수량</th>
                  <th className="p-2 text-right">가격</th>
                  <th className="p-2">등록일</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="p-2">
                      {p.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image_url}
                          alt=""
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded bg-zinc-100 dark:bg-zinc-800" />
                      )}
                    </td>
                    <td className="p-2 font-medium">{p.name}</td>
                    <td className="p-2">{p.categories?.name ?? "-"}</td>
                    <td className="p-2">{p.color ?? "-"}</td>
                    <td className="p-2">{p.size ?? "-"}</td>
                    <td className="p-2 text-right">{p.quantity}</td>
                    <td className="p-2 text-right">
                      ₩{Number(p.price).toLocaleString("ko-KR")}
                    </td>
                    <td className="p-2 text-zinc-500">
                      {new Date(p.created_at).toLocaleDateString("ko-KR")}
                    </td>
                    <td className="p-2">
                      <ProductActions
                        product={{
                          id: p.id,
                          name: p.name,
                          color: p.color,
                          size: p.size,
                          quantity: p.quantity,
                          price: p.price,
                          category_id: p.category_id,
                        }}
                        categories={categories}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
