"use client";

import { useState, useTransition } from "react";
import { createProduct, updateProduct } from "./actions";

type Category = { id: number; name: string };

export type ProductForForm = {
  id: number;
  name: string;
  color: string | null;
  size: string | null;
  quantity: number;
  price: number | string;
  category_id: number | null;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  product?: ProductForForm;
};

export default function ProductFormModal({
  isOpen,
  onClose,
  categories,
  product,
}: Props) {
  const isEdit = !!product;
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function close() {
    if (isPending) return;
    setError(null);
    onClose();
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        if (isEdit) await updateProduct(formData);
        else await createProduct(formData);
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "저장에 실패했습니다.");
      }
    });
  }

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={close}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {isEdit ? "상품 수정" : "상품 추가"}
          </h3>
          <button
            type="button"
            onClick={close}
            aria-label="닫기"
            className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-800">
            ⚠ {error}
          </div>
        )}

        <form
          action={handleSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {isEdit && (
            <input type="hidden" name="id" value={product!.id} />
          )}

          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            <span>
              상품명 <span className="text-red-600">*</span>
            </span>
            <input
              name="name"
              required
              defaultValue={product?.name ?? ""}
              className="rounded border px-3 py-2"
              placeholder="화이트 셔츠"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span>
              카테고리 <span className="text-red-600">*</span>
            </span>
            <select
              name="category_id"
              required
              defaultValue={product?.category_id != null ? String(product.category_id) : ""}
              className="rounded border px-3 py-2"
            >
              <option value="" disabled>
                선택...
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm">
            색상
            <input
              name="color"
              defaultValue={product?.color ?? ""}
              className="rounded border px-3 py-2"
              placeholder="화이트"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            사이즈
            <input
              name="size"
              defaultValue={product?.size ?? ""}
              className="rounded border px-3 py-2"
              placeholder="M"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            수량
            <input
              name="quantity"
              type="number"
              min={0}
              defaultValue={product?.quantity ?? 0}
              className="rounded border px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            가격(₩)
            <input
              name="price"
              type="number"
              min={0}
              step="0.01"
              defaultValue={
                product?.price != null ? Number(product.price) : 0
              }
              className="rounded border px-3 py-2"
            />
          </label>

          <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={close}
              disabled={isPending}
              className="rounded border px-4 py-2 text-sm disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
              {isPending ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
