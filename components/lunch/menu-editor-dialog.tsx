"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MENU_NAME_MAX_LENGTH } from "@/lib/lunch/roulette";

const SWATCHES = [1, 2, 3, 4, 5, 2, 3].map((n) => `var(--chart-${n})`);

const countChars = (value: string) => [...value].length;
/** maxLength alone lets a Korean IME commit a 9th syllable, so clamp again after composition. */
const clampLength = (value: string) => [...value].slice(0, MENU_NAME_MAX_LENGTH).join("");

export function MenuEditorDialog({
  open,
  onOpenChange,
  menus,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  menus: readonly string[];
  onSave: (names: string[]) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        {open && <EditorForm menus={menus} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function EditorForm({ menus, onSave }: { menus: readonly string[]; onSave: (names: string[]) => void }) {
  const [drafts, setDrafts] = useState(() => [...menus]);
  const setDraft = (index: number, value: string) =>
    setDrafts((prev) => prev.map((v, i) => (i === index ? value : v)));

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(drafts);
      }}
    >
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold">메뉴 바꾸기</DialogTitle>
        <DialogDescription>
          바꾼 이름은 이 화면에서만 유지돼요. 새로고침하면 오늘 날씨 메뉴로 다시 채워져요.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-2">
        {drafts.map((value, i) => (
          <div key={i} className="flex items-center gap-2">
            <span aria-hidden className="size-3.5 shrink-0 rounded-full" style={{ background: SWATCHES[i] }} />
            <Input
              aria-label={`${i + 1}번 칸 메뉴`}
              maxLength={MENU_NAME_MAX_LENGTH}
              value={value}
              onChange={(e) => {
                const next = e.currentTarget.value;
                const composing = (e.nativeEvent as InputEvent).isComposing;
                setDraft(i, composing ? next : clampLength(next));
              }}
              onCompositionEnd={(e) => setDraft(i, clampLength(e.currentTarget.value))}
            />
            <span className="w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {Math.min(countChars(value), MENU_NAME_MAX_LENGTH)}/{MENU_NAME_MAX_LENGTH}
            </span>
          </div>
        ))}
      </div>

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="ghost" />}>취소</DialogClose>
        <Button type="submit">저장</Button>
      </DialogFooter>
    </form>
  );
}
