"use client";

import { useState } from "react";
import ProductFormModal from "./ProductFormModal";

type Category = { id: number; name: string };

export default function AddProductButton({
  categories,
}: {
  categories: Category[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-base font-semibold text-white shadow-md transition hover:bg-blue-700 hover:shadow-lg active:bg-blue-800"
      >
        <span className="text-xl leading-none">+</span>
        상품 추가
      </button>
      <ProductFormModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        categories={categories}
      />
    </>
  );
}
