"use client";

import { subcategoryValue, type Category, type Material } from "@marketplace/shared";
import { useState } from "react";
import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { CheckboxGroup } from "@/components/ui/checkbox-group";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProduct } from "@/lib/product/actions";
import type { OwnProduct } from "@/lib/product/data";
import { VariantFields } from "./variant-fields";

interface ProductFormProps {
  /** Null for a new product. */
  product: OwnProduct | null;
  categories: readonly Category[];
  materials: readonly Material[];
}

export function ProductForm({ product, categories, materials }: ProductFormProps) {
  const { state, pending, formProps } = useAuthForm(saveProduct);
  const [isChanged, setIsChanged] = useState(false);
  const errors = state.errors ?? {};

  const initial = {
    title: product?.title,
    description: product?.description,
    priceCzk: product?.priceCzk?.toString(),
    dimensions: product?.dimensions,
    subcategory:
      product?.categorySlug && product.subcategorySlug
        ? subcategoryValue(product.categorySlug, product.subcategorySlug)
        : null,
  };
  const field = (name: keyof typeof initial) => ({
    name,
    defaultValue: state.values?.[name] ?? initial[name] ?? "",
    error: errors[name],
  });

  return (
    <form
      {...formProps}
      onChange={() => setIsChanged(true)}
      onSubmit={(event) => {
        setIsChanged(false);
        formProps.onSubmit(event);
      }}
      className="space-y-10"
    >
      {product && <input type="hidden" name="productId" value={product.id} />}
      {state.problem && <Notice title={state.problem} />}
      <div className="space-y-5">
        <Input
          {...field("title")}
          label="Název"
          hint={
            product
              ? "Adresa výrobku na webu se přejmenováním nezmění."
              : "Vznikne z něj i adresa výrobku na webu, která se už nezmění."
          }
          required
        />
        <Textarea
          {...field("description")}
          label="Popis"
          hint="Jak výrobek vznikl, čím je zvláštní a jak se o něj starat. Nejvýš 5000 znaků."
          rows={8}
        />
        <Select {...field("subcategory")} label="Kategorie">
          <option value="">Vyberte kategorii</option>
          {categories.map((category) => (
            <optgroup key={category.slug} label={category.name}>
              {category.subcategories.map(({ slug, name }) => (
                <option key={slug} value={subcategoryValue(category.slug, slug)}>
                  {name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Input
          {...field("priceCzk")}
          label="Cena v Kč"
          hint="Celé koruny včetně DPH"
          inputMode="numeric"
          className="max-w-50"
        />
        <Input {...field("dimensions")} label="Rozměry" hint="Například 8 × 10 cm, objem 300 ml" />
        <CheckboxGroup
          legend="Materiály"
          name="materials"
          options={materials.map(({ slug, name }) => ({ value: slug, label: name }))}
          defaultValue={product?.materials}
          error={errors.materials}
        />
      </div>
      <section aria-labelledby="sklad">
        <h2 id="sklad" className="mb-4 font-heading text-subtitle font-medium">
          Sklad
        </h2>
        <VariantFields
          optionName={product?.optionName ?? null}
          variants={product?.variants ?? []}
          errors={errors}
          onChange={() => setIsChanged(true)}
        />
      </section>
      <div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Ukládáme…" : product ? "Uložit změny" : "Uložit koncept"}
        </Button>
        <p role="status" className="mt-3 text-center font-semibold">
          {state.done && !pending && !isChanged && "Změny jsou uložené."}
        </p>
      </div>
    </form>
  );
}
