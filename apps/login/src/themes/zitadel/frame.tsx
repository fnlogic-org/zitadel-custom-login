import { BackgroundWrapper } from "@/components/background-wrapper";
import type { FrameProps } from "../contract";

export function ZitadelFrame({ children, languageSwitcher, colorModeSwitch }: FrameProps) {
  return (
    <BackgroundWrapper
      className={`bg-background-light-600 dark:bg-background-dark-600 relative flex min-h-screen flex-col justify-center`}
    >
      <div className="relative mx-auto w-full max-w-[1100px] py-8">
        <div>{children}</div>
        <div className="mx-auto flex max-w-[440px] flex-row items-center justify-end space-x-4 px-4 py-4 md:max-w-full md:px-8">
          {languageSwitcher}
          {colorModeSwitch}
        </div>
      </div>
    </BackgroundWrapper>
  );
}
