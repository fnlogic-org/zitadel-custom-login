import type { FrameProps } from "../contract";

export function HighRankFrame({ children, languageSwitcher, colorModeSwitch, app }: FrameProps) {
  const brand = (
    <>
      <span className="hr-mark" aria-hidden="true">
        H
      </span>
      <span className="hr-wordmark">{app?.label ?? "HighRank"}</span>
    </>
  );

  return (
    <div className="hr-page">
      <header className="hr-topbar">
        <div className="hr-topbar-inner">
          {app?.siteUrl ? (
            <a className="hr-brand" href={app.siteUrl}>
              {brand}
            </a>
          ) : (
            <span className="hr-brand">{brand}</span>
          )}
        </div>
      </header>
      <main className="hr-main">
        <div className="hr-content">{children}</div>
        <div className="hr-switches">
          {languageSwitcher}
          {colorModeSwitch}
        </div>
      </main>
    </div>
  );
}
