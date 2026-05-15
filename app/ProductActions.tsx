"use client";

import { useState, useTransition } from "react";
import { deleteProduct } from "./actions";
import ProductFormModal, { type ProductForForm } from "./ProductFormModal";

type Category = { id: number; name: string };

export default function ProductActions({
  product,
  categories,
}: {
  product: ProductForForm;
  categories: Category[];
}) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, startDelete] = useTransition();

  function handleDelete() {
    if (!window.confirm(`"${product.name}"을(를) 정말 삭제하시겠습니까?`)) {
      return;
    }
    startDelete(async () => {
      const formData = new FormData();
      formData.set("id", String(product.id));
      try {
        await deleteProduct(formData);
      } catch (e) {
        alert(e instanceof Error ? e.message : "삭제에 실패했습니다.");
      }
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => setIsEditOpen(true)}
        className="rounded border px-2 py-1 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800"
      >
        수정
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
      >
        {isDeleting ? "삭제 중..." : "삭제"}
      </button>
      <ProductFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        categories={categories}
        product={product}
      />
    </div>
  );
}
