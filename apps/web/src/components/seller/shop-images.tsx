"use client";

import { ALLOWED_IMAGE_TYPES } from "@marketplace/shared";
import { useRef, useState, useTransition } from "react";
import { UploadList } from "@/components/media/upload-list";
import { usePhotoUploads } from "@/components/media/use-photo-uploads";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import {
  createSellerImageUpload,
  removeSellerImage,
  setSellerImage,
} from "@/lib/seller/image-actions";
import type { SellerImageKind } from "@/lib/seller/image-kind";
import { SellerImage } from "./seller-image";

const TEXTS = {
  logo: {
    title: "Logo",
    hint: "Ukazuje se v kruhu, nejlépe vypadá čtvercový obrázek.",
    empty: "Zatím bez loga",
    add: "Nahrát logo",
    change: "Vyměnit logo",
    remove: "Odebrat logo",
    saved: "Logo je uložené.",
    removed: "Logo je odebrané.",
  },
  workshop: {
    title: "Fotka dílny",
    hint: "Ukazuje se na šířku, z fotky na výšku je vidět jen střed.",
    empty: "Zatím bez fotky dílny",
    add: "Nahrát fotku dílny",
    change: "Vyměnit fotku dílny",
    remove: "Odebrat fotku dílny",
    saved: "Fotka dílny je uložená.",
    removed: "Fotka dílny je odebraná.",
  },
} as const satisfies Record<SellerImageKind, Record<string, string>>;

function ShopImage({ kind, path }: { kind: SellerImageKind; path: string | null }) {
  const texts = TEXTS[kind];
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState<string>();
  const [isRemoving, startRemoving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadButton = useRef<HTMLButtonElement>(null);
  const { uploads, add, retry, remove } = usePhotoUploads({
    createTarget: createSellerImageUpload,
    attach: async (uploaded) => {
      const result = await setSellerImage(kind, uploaded);
      if (!result.problem) setMessage(texts.saved);
      return result;
    },
  });
  const isBusy = isRemoving || uploads.some((upload) => !upload.problem);

  function clear() {
    setMessage("");
    setProblem(undefined);
  }

  function choose(file: File | undefined) {
    if (!file) return;
    clear();
    // Only one image is needed, so a new choice replaces the failed one.
    for (const { key } of uploads) remove(key);
    add([file]);
  }

  function removeImage() {
    clear();
    startRemoving(async () => {
      let result: { problem?: string };
      try {
        result = await removeSellerImage(kind);
      } catch {
        result = { problem: "Nepodařilo se to. Zkuste to prosím za chvíli znovu." };
      }
      // Updates after an await need their own transition to appear together with the new data.
      startRemoving(() => {
        setProblem(result.problem);
        if (!result.problem) setMessage(texts.removed);
      });
      // The pressed button disappears with the image.
      if (!result.problem) uploadButton.current?.focus();
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold">{texts.title}</h3>
        <p className="text-small text-muted">{texts.hint}</p>
      </div>
      <SellerImage kind={kind} path={path} alt={path ? texts.title : texts.empty} />
      {problem && <Notice title={problem} />}
      <UploadList
        label={`${texts.title}: nahrávání`}
        uploads={uploads}
        onRetry={(upload) => {
          clear();
          retry(upload);
        }}
        onRemove={remove}
      />
      <input
        ref={fileInput}
        type="file"
        hidden
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={(event) => {
          choose(event.target.files?.[0]);
          // The same file can be chosen again.
          event.target.value = "";
        }}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          ref={uploadButton}
          variant="secondary"
          // Stays focusable, otherwise the keyboard would lose its place during the upload.
          aria-disabled={isBusy}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
          onClick={() => {
            if (!isBusy) fileInput.current?.click();
          }}
        >
          {path ? texts.change : texts.add}
        </Button>
        {path && (
          <Button
            variant="secondary"
            aria-disabled={isBusy}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            onClick={() => {
              if (!isBusy) removeImage();
            }}
          >
            {texts.remove}
          </Button>
        )}
      </div>
      <p role="status" className="font-semibold empty:hidden">
        {message}
      </p>
    </div>
  );
}

interface ShopImagesProps {
  logoPath: string | null;
  workshopPath: string | null;
}

/** Upload, exchange and removal of the logo and the workshop photo. */
export function ShopImages({ logoPath, workshopPath }: ShopImagesProps) {
  return (
    <div className="space-y-8">
      <p className="text-ink-2">
        Oba obrázky jsou nepovinné a ukládají se hned. Před nahráním je zmenšíme a odstraníme z nich
        skryté údaje, například místo pořízení.
      </p>
      <ShopImage kind="logo" path={logoPath} />
      <ShopImage kind="workshop" path={workshopPath} />
    </div>
  );
}
