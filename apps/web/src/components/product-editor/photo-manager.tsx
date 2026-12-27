"use client";

import { ALLOWED_IMAGE_TYPES, MAX_PRODUCT_IMAGES } from "@marketplace/shared";
import { useOptimistic, useRef, useState, useTransition, type DragEvent } from "react";
import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { FieldMessage } from "@/components/ui/field-message";
import { Icon, type IconName } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { cn } from "@/lib/cn";
import { getDropPosition, moveItem } from "@/lib/move-item";
import type { OwnPhoto } from "@/lib/product/data";
import { deletePhoto, savePhotoDescriptions, sortPhotos } from "@/lib/product/photo-actions";
import { usePhotoUploads } from "./use-photo-uploads";

interface PhotoManagerProps {
  productId: string;
  title: string;
  /** In their order, the first one is the main photo. */
  photos: readonly OwnPhoto[];
}

/** A photo being dragged, and the gap between photos where it would land. */
interface Drag {
  from: number;
  gap: number;
}

interface IconButtonProps {
  icon: IconName;
  label: string;
  disabled: boolean;
  onClick: () => void;
  className?: string;
}

function IconButton({ icon, label, disabled, onClick, className }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      // Stays focusable while something is being saved, otherwise the keyboard would lose its place.
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onClick();
      }}
      className="flex size-10.5 cursor-pointer items-center justify-center rounded-pill border border-line transition-colors aria-disabled:cursor-not-allowed aria-disabled:text-disabled-ink hovered:border-ink"
    >
      <Icon name={icon} size={18} className={className} />
    </button>
  );
}

/** The gap before or behind the row number `index`, whichever is closer to the mouse. */
function getGap(event: DragEvent<HTMLElement>, index: number): number {
  const { top, height } = event.currentTarget.getBoundingClientRect();
  return event.clientY < top + height / 2 ? index : index + 1;
}

/** Photos of one product: upload, order, descriptions and removal. */
export function PhotoManager({ productId, title, photos: savedPhotos }: PhotoManagerProps) {
  // A moved photo takes its new place at once; after an error it returns.
  const [photos, showPhotos] = useOptimistic(savedPhotos);
  const [drag, setDrag] = useState<Drag | null>(null);
  const { uploads, add, retry, remove } = usePhotoUploads(productId);
  const { state, pending: isSaving, formProps } = useAuthForm(savePhotoDescriptions);
  const [isWorking, startWork] = useTransition();
  const [problem, setProblem] = useState<string>();
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const waiting = uploads.filter((upload) => !upload.problem).length;
  const free = MAX_PRODUCT_IMAGES - photos.length - waiting;

  function choose(files: readonly File[]) {
    setMessage("");
    setProblem(
      files.length > free
        ? `K výrobku se vejde nejvýš ${MAX_PRODUCT_IMAGES} fotek, některé jsme vynechali.`
        : undefined,
    );
    add(files.slice(0, Math.max(0, free)));
  }

  function run(
    action: () => Promise<{ problem?: string }>,
    success: string,
    after?: () => void,
    expected?: readonly OwnPhoto[],
  ) {
    setMessage("");
    setProblem(undefined);
    startWork(async () => {
      if (expected) showPhotos(expected);
      let result: { problem?: string };
      try {
        result = await action();
      } catch {
        result = { problem: "Nepodařilo se to. Zkuste to prosím za chvíli znovu." };
      }
      // Updates after an await need their own transition to appear together with the new data.
      startWork(() => {
        setProblem(result.problem);
        if (!result.problem) setMessage(success);
      });
      if (!result.problem) after?.();
    });
  }

  function place(from: number, to: number, after?: () => void) {
    if (from === to) return;
    const moved = moveItem(photos, from, to);
    run(
      () =>
        sortPhotos(
          productId,
          moved.map(({ id }) => id),
        ),
      `Fotka je na ${to + 1}. místě z ${moved.length}.`,
      after,
      moved,
    );
  }

  function move(index: number, step: -1 | 1) {
    const id = photos[index]?.id;
    // Moving the row in the page can take the focus away from the pressed button.
    const label = document.activeElement?.getAttribute("aria-label");
    place(index, index + step, () => {
      requestAnimationFrame(() => {
        const row = list.current?.querySelector(`[data-photo="${id}"]`);
        const buttons = row?.querySelectorAll<HTMLButtonElement>("button") ?? [];
        const same = [...buttons].find((button) => button.getAttribute("aria-label") === label);
        (same ?? buttons[step === -1 ? 0 : 1])?.focus();
      });
    });
  }

  function startDrag(event: DragEvent<HTMLElement>, from: number) {
    const row = event.currentTarget.closest("li");
    if (row) {
      const { left, top } = row.getBoundingClientRect();
      event.dataTransfer.setDragImage(row, event.clientX - left, event.clientY - top);
    }
    event.dataTransfer.effectAllowed = "move";
    // Firefox drags only something with data. The own type cannot be dropped into a text field.
    event.dataTransfer.setData("application/x-photo", String(from));
    setDrag({ from, gap: from });
  }

  function dragOver(event: DragEvent<HTMLElement>, index: number) {
    // Something else is dragged, e.g. a text.
    if (!drag) return;
    // Allows to drop here.
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const gap = getGap(event, index);
    if (gap !== drag.gap) setDrag({ ...drag, gap });
  }

  function drop(event: DragEvent<HTMLElement>, index: number) {
    if (!drag) return;
    event.preventDefault();
    setDrag(null);
    // Not `drag.gap`, which may be a moment behind a fast mouse.
    place(drag.from, getDropPosition(drag.from, getGap(event, index)));
  }

  /** The line where the photo would land; none next to its own place, where nothing changes. */
  function isGap(gap: number): boolean {
    return drag?.gap === gap && getDropPosition(drag.from, gap) !== drag.from;
  }

  return (
    <div className="space-y-5">
      <p className="text-ink-2">
        Nejvýš {MAX_PRODUCT_IMAGES} fotek, první je hlavní. Pořadí změníte přetažením fotky nebo
        šipkami. Před nahráním fotky zmenšíme a odstraníme z nich skryté údaje, například místo
        pořízení.
      </p>
      {problem && <Notice title={problem} />}
      {photos.length > 0 && (
        <form {...formProps} className="space-y-5">
          <input type="hidden" name="productId" value={productId} />
          {state.problem && <Notice title={state.problem} />}
          <ul ref={list} className="divide-y divide-line border-y border-line">
            {photos.map((photo, index) => (
              <li
                key={photo.id}
                data-photo={photo.id}
                onDragOver={(event) => dragOver(event, index)}
                onDrop={(event) => drop(event, index)}
                className={cn("relative flex gap-4 py-4", drag?.from === index && "opacity-40")}
              >
                {isGap(index) && (
                  <span className="pointer-events-none absolute inset-x-0 -top-0.5 h-1 rounded-pill bg-ink" />
                )}
                {index === photos.length - 1 && isGap(photos.length) && (
                  <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-1 rounded-pill bg-ink" />
                )}
                {/* Only the photo starts a drag, so the text in the field can still be selected. */}
                <div
                  draggable={!isWorking && photos.length > 1}
                  onDragStart={(event) => startDrag(event, index)}
                  onDragEnd={() => setDrag(null)}
                  className={cn(
                    "shrink-0 self-start",
                    !isWorking && photos.length > 1 && "cursor-grab active:cursor-grabbing",
                  )}
                >
                  <Image
                    path={photo.path}
                    alt={photo.description ?? `Fotka ${index + 1}`}
                    tone={index}
                    sizes="112px"
                    // Otherwise the browser would drag the image file itself.
                    className="pointer-events-none aspect-square w-28 rounded-thumb"
                  />
                </div>
                <div className="min-w-0 grow space-y-3">
                  <Input
                    label={index === 0 ? "Popisek hlavní fotky" : `Popisek fotky ${index + 1}`}
                    name={photo.id}
                    placeholder={title}
                    defaultValue={photo.description ?? ""}
                    error={state.errors?.[photo.id]}
                  />
                  <div className="flex gap-2">
                    <IconButton
                      icon="chevron-down"
                      className="rotate-180"
                      label={`Posunout fotku ${index + 1} dopředu`}
                      disabled={isWorking || index === 0}
                      onClick={() => move(index, -1)}
                    />
                    <IconButton
                      icon="chevron-down"
                      label={`Posunout fotku ${index + 1} dozadu`}
                      disabled={isWorking || index === photos.length - 1}
                      onClick={() => move(index, 1)}
                    />
                    <IconButton
                      icon="close"
                      label={`Smazat fotku ${index + 1}`}
                      disabled={isWorking}
                      onClick={() =>
                        run(
                          () => deletePhoto(productId, photo.id),
                          "Fotka je smazaná.",
                          () => addButton.current?.focus(),
                        )
                      }
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <FieldMessage id="popisky-napoveda">
            Popisek je nepovinný. Přečtou ho nevidomí a vyhledávače, jinak použijeme název výrobku.
          </FieldMessage>
          <Button type="submit" variant="secondary" disabled={isSaving}>
            {isSaving ? "Ukládáme…" : "Uložit popisky"}
          </Button>
          <p role="status" className="font-semibold empty:hidden">
            {state.done && !isSaving && "Popisky jsou uložené."}
          </p>
        </form>
      )}
      {uploads.length > 0 && (
        <ul aria-label="Nahrávané fotky" className="space-y-4">
          {uploads.map((upload) => (
            <li key={upload.key} className="rounded-card border border-line px-5 py-4">
              <p className="font-semibold break-words">{upload.file.name}</p>
              {upload.problem ? (
                <>
                  <p role="alert" className="mt-1">
                    <span aria-hidden="true">× </span>
                    {upload.problem}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Button variant="secondary" onClick={() => retry(upload)}>
                      Zkusit znovu
                    </Button>
                    <Button variant="secondary" onClick={() => remove(upload.key)}>
                      Vynechat
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <progress
                    aria-label={`Nahrávání ${upload.file.name}`}
                    max={100}
                    value={upload.progress ?? 0}
                    className="upload-progress mt-3 block h-1.5 w-full"
                  />
                  <p className="mt-1.5 text-small text-muted">
                    {upload.progress === null ? "Čeká" : "Nahráváme…"}
                  </p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <input
        ref={fileInput}
        type="file"
        hidden
        multiple
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={(event) => {
          choose([...(event.target.files ?? [])]);
          // The same file can be chosen again.
          event.target.value = "";
        }}
      />
      <Button ref={addButton} disabled={free <= 0} onClick={() => fileInput.current?.click()}>
        Přidat fotky
      </Button>
      <p role="status" className="font-semibold empty:hidden">
        {message}
      </p>
    </div>
  );
}
