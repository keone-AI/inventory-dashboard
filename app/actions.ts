"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

function str(formData: FormData, key: string): string | null {
  const v = formData.get(key);
  if (typeof v !== "string") return null;
  const trimmed = v.trim();
  return trimmed === "" ? null : trimmed;
}

export async function createProduct(formData: FormData) {
  const supabase = createClient(await cookies());

  const name = str(formData, "name");
  if (!name) throw new Error("상품명은 필수입니다.");

  const categoryRaw = str(formData, "category_id");
  const category_id = categoryRaw ? Number(categoryRaw) : null;

  const { error } = await supabase.from("products").insert({
    name,
    category_id,
    color: str(formData, "color"),
    size: str(formData, "size"),
    quantity: Number(formData.get("quantity") ?? 0),
    price: Number(formData.get("price") ?? 0),
    image_url: str(formData, "image_url"),
  });

  if (error) throw new Error(`등록 실패: ${error.message}`);
  revalidatePath("/");
}

export async function updateProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) throw new Error("잘못된 id");

  const supabase = createClient(await cookies());

  const name = str(formData, "name");
  if (!name) throw new Error("상품명은 필수입니다.");

  const categoryRaw = str(formData, "category_id");
  const category_id = categoryRaw ? Number(categoryRaw) : null;

  const { error } = await supabase
    .from("products")
    .update({
      name,
      category_id,
      color: str(formData, "color"),
      size: str(formData, "size"),
      quantity: Number(formData.get("quantity") ?? 0),
      price: Number(formData.get("price") ?? 0),
    })
    .eq("id", id);

  if (error) throw new Error(`수정 실패: ${error.message}`);
  revalidatePath("/");
}

export async function deleteProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) throw new Error("잘못된 id");

  const supabase = createClient(await cookies());
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) throw new Error(`삭제 실패: ${error.message}`);
  revalidatePath("/");
}
