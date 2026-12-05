"use client";

import { Card } from "@/components/card";
import { useResponsiveLayout } from "@/lib/theme-hooks";
import type { ScreenSlots } from "../contract";

/**
 * Upstream's DynamicTheme markup, unchanged.
 *
 * Side-by-side: `intro` (title, description) goes left, `form` goes right; without
 * `intro` the form stays on the right. Stacked: title centered, form below.
 */
export function ZitadelScreen({ intro, form, logo }: ScreenSlots) {
  const { isSideBySide } = useResponsiveLayout();
  const hasIntro = intro !== null;

  return isSideBySide ? (
    <div className="relative mx-auto w-full max-w-[1100px] px-8 py-4">
      <Card>
        <div className="flex min-h-[400px]">
          {/* Left side: intro + branding */}
          <div className="from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 flex w-1/2 flex-col justify-center bg-gradient-to-br p-4 lg:p-8">
            <div className="mx-auto max-w-[440px] space-y-8">
              {logo}

              {hasIntro && (
                <div className="flex flex-col items-start space-y-4 text-left">
                  <div className="space-y-6 [&_h1]:text-left [&_h1]:text-4xl [&_h1]:leading-tight [&_h1]:text-gray-900 [&_h1]:lg:text-4xl [&_h1]:dark:text-white [&_p]:text-left [&_p]:leading-relaxed [&_p]:text-gray-700 [&_p]:dark:text-gray-300">
                    {intro}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right side: form */}
          <div className="flex w-1/2 items-center justify-center p-4 lg:p-8">
            <div className="w-full max-w-[440px]">
              <div className="space-y-6">{form}</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  ) : (
    <div className="relative mx-auto w-full max-w-[440px] px-4 py-4">
      <Card>
        <div className="mx-auto flex flex-col items-center space-y-8">
          <div className="relative flex flex-row items-center justify-center">{logo}</div>

          {hasIntro ? (
            <>
              {/* Title and description - center aligned */}
              <div className="mb-4 flex w-full flex-col items-center text-center">{intro}</div>

              {/* Form content - left aligned */}
              <div className="w-full">{form}</div>
            </>
          ) : (
            <div className="w-full">{form}</div>
          )}

          <div className="flex flex-row justify-between"></div>
        </div>
      </Card>
    </div>
  );
}
