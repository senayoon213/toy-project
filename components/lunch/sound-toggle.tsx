import { Volume2Icon, VolumeXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** 화면 오른쪽 위 소리 켜기·끄기 아이콘 버튼 (result-effects 수용 기준 1–3). */
export function SoundToggle({ on, onToggle, disabled }: { on: boolean; onToggle?: () => void; disabled?: boolean }) {
  const label = on ? "소리 끄기" : "소리 켜기";
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label={label}
      aria-pressed={on}
      title={label}
      disabled={disabled}
      onClick={onToggle}
      className={on ? "text-primary" : undefined}
    >
      {on ? <Volume2Icon className="size-5" /> : <VolumeXIcon className="size-5" />}
    </Button>
  );
}
