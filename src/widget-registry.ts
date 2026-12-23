export const WIDGETS: Record<string, string> = {
  handcrafted_voice_check: "Handcrafted Voice Check",
  craft_content_improver: "Craft Content Improver",
};

// These panels consume wave's plainText and sections, not the shared helixResults payload.
export const widgetUri = (name: string) => `ui://helix/${name}/v1.html`;
