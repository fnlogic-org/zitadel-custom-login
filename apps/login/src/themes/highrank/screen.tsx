import type { ScreenSlots } from "../contract";

export function HighRankScreen({ intro, form, logo }: ScreenSlots) {
  return (
    <div className="hr-card">
      {logo !== null && <div className="hr-logo">{logo}</div>}
      {intro !== null && <div className="hr-intro">{intro}</div>}
      <div className="hr-form">{form}</div>
    </div>
  );
}
