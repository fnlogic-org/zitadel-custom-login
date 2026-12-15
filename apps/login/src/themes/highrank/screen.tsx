import type { ScreenName, ScreenSlots } from "../contract";

export function makeHighRankScreen(name: ScreenName) {
  return function HighRankScreen({ intro, form, logo }: ScreenSlots) {
    return (
      <div className={`hr-card hr-screen-${name}`} data-screen={name}>
        {logo !== null && <div className="hr-logo">{logo}</div>}
        {intro !== null && <div className="hr-intro">{intro}</div>}
        <div className="hr-form">{form}</div>
      </div>
    );
  };
}
