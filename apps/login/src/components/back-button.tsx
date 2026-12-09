"use client";

import { useRouter } from "next/navigation";
import { Button, ButtonVariants, type ButtonProps } from "./button";
import { Translated } from "./translated";

export function BackButton(props: ButtonProps) {
  const router = useRouter();
  return (
    <Button {...props} type="button" variant={ButtonVariants.Secondary} onClick={() => router.back()}>
      <Translated i18nKey="back" namespace="common" />
    </Button>
  );
}
