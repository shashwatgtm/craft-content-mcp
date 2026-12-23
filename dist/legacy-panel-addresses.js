// Permanent aliases. Never remove an entry. The release check found the template
// but no literal wave URIs. These are the tools/list results from 8275b0e2.
const waveHashes = [
    "3531e554c325", // Wave, meta payload, domain off
    "79565ac2d821", // Wave, meta payload, domain on
    "75dfaf8e353e", // Wave, full payload, domain off
    "c3c7f8af1018", // Wave, full payload, domain on
];
const wavePanels = ["handcrafted_voice_check", "craft_content_improver"];
export const LEGACY_PANEL_ADDRESSES = waveHashes.flatMap(hash => wavePanels.map(name => ({ uri: `ui://helix-wave3-${hash}/${name}.html`, name })));
export function legacyPanelName(uri) {
    const recorded = LEGACY_PANEL_ADDRESSES.find(alias => alias.uri === uri);
    if (recorded)
        return recorded.name;
    // Source edits produced unrecorded hashes. Accept only the original format
    // and the two names served by the old wave registry.
    const name = /^ui:\/\/helix-wave3-[a-f0-9]{12}\/([a-z_]+)\.html$/.exec(uri)?.[1];
    return name && wavePanels.includes(name) ? name : undefined;
}
//# sourceMappingURL=legacy-panel-addresses.js.map