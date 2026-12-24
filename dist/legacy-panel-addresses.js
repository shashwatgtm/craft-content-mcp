// Permanent aliases. Keep the four Wave builds from 8275b0e2 and all build
// IDs recorded in src/build-profile.ts or dist/build-profile.js through r2.
// A recorded ID does not imply that its Wave profile was deployed.
const waveHashes = [
    "3531e554c325", // Wave, meta payload, domain off
    "79565ac2d821", // Wave, meta payload, domain on
    "75dfaf8e353e", // Wave, full payload, domain off
    "c3c7f8af1018", // Wave, full payload, domain on
    "4211b0bed2c9", // Live build fe1ed302
    "009b00c09fad", "00eaba1ce383", "02cc781ead37", "032c84c49248", "041f7201129a",
    "06599211efc7", "0b5d1d1a9e30", "0e03615780c9", "0e83bfa49be5", "12be44a4cf5a",
    "13569bcc3afa", "13c80059c51e", "1587a1c5c2b6", "15fe409387dd", "1b43ca509ec2",
    "1c680ff2bcb0", "1dc2735bf5bf", "1e197ae53a47", "1f55c9841368", "2134d7d6d660",
    "23682e19e30f", "260d698ec3fe", "269762bee554", "27de156b797e", "2917e4b361cd",
    "293d0a72ab0a", "2942b71be9a4", "2a0ac7d76e22", "2b254151c20b", "2e4eca642348",
    "338508fae10e", "35caee743bb9", "364016d48fb5", "38a31eb9fdf4", "39900a74a66a",
    "3a630d71f6e2", "3bfdf5708eff", "3c6b89d5beb6", "3fcc2304ad4f", "4442adbf489d",
    "44bc4b44db62", "45be520608fb", "45f40bf6867b", "46cab19a9236", "48f5ccf415ae",
    "49d9d8940a51", "4b3b69950019", "4dbbe3210e60", "50027f1b2b48", "51f43cf593d3",
    "52bc604316ea", "54cd64599221", "557c8882dbda", "55a5fe2705a4", "561a609d653c",
    "572fd11d798f", "595447857d9e", "59f13d3a188d", "6194bf14855f", "66b311887761",
    "699616b8bf91", "69a4df4979b7", "6a22416f985a", "6aab6a51de87", "6b291466ebf6",
    "6e45730f05f7", "6e5acc01cdc5", "798ea874df93", "7e5d771c15bf", "7f8454ea7cf0",
    "84827280a236", "86211ffcd4ee", "89fbfd06829f", "8b68aac117e2", "8c0e831623ef",
    "8c225219b114", "8caebd0b5c84", "8e0c98ae6004", "8e47c7475bf6", "8ed6c21891e6",
    "90a0bed6b230", "913570353405", "970aa1d40e4d", "973141958286", "9988f5b9c72d",
    "9b9d002439fe", "a04aa23dc3ae", "a24d0c5fb0c2", "a3771ffca244", "a39bccf39e59",
    "a55c9d91b2cf", "a5fa7c104c45", "aa9cf48e0b81", "ab6a5cdd8fec", "abfb2c82d865",
    "ae7407a64f8e", "b57046e7fa66", "b5b9b350381e", "b654e51fe75e", "b78b114791bd",
    "b927c1db1507", "b97c1304614f", "bced42d62d27", "bf7f9da4442b", "c03fbbe396f9",
    "c275a3c5a3b3", "c395b62e8dc4", "c4563e8e3f49", "c471e43dfcf6", "c4ba661cee61",
    "c683b1333bae", "c75714d6cbb0", "c7626ed3db83", "c7cfe5be5104", "c83d0efe43c1",
    "ca6e6b5fceee", "caa2aea75b6c", "cc934d8f5949", "cd36f39435ea", "cff765754cfd",
    "d192f387bad3", "d20a9ca24695", "d6bacb8d36ec", "d727f2b8c81b", "da2b3ff7b014",
    "da80b94e97a5", "da8d403b9eb4", "dde0281fd642", "dfe2b5602531", "e271ec067720",
    "e4de650144c6", "e563e11ec3b5", "e6515aa346fc", "e8117a615d02", "e9d69d8f3fc9",
    "ec1d97bea4fa", "ec39202b3e0b", "ecf87f3971cd", "ef46ce7021df", "ef77cf33ec31",
    "f1253f8f4c6c", "f14e090197df", "f374fac1e52d", "f63e190ae306", "f65da78ac496",
    "f8243c5afbea", "faed78bdc2a1", "fbaecf8e3d6e", "fbe30866333c", "fc8b7dccb03c",
    "fdd41b0e5762", "fdeed7279ca0",
];
const wavePanels = ["handcrafted_voice_check", "craft_content_improver"];
export const LEGACY_PANEL_ADDRESSES = [
    ...wavePanels.map(name => ({ uri: `ui://helix-wave2/${name}.html`, name })),
    ...waveHashes.flatMap(hash => wavePanels.map(name => ({ uri: `ui://helix-wave3-${hash}/${name}.html`, name }))),
];
const panelNames = new Map(LEGACY_PANEL_ADDRESSES.map(({ uri, name }) => [uri, name]));
export function legacyPanelName(uri) {
    const recorded = panelNames.get(uri);
    if (recorded)
        return recorded;
    // Source edits produced unrecorded hashes. Accept only the original format
    // and the two names served by the old wave registry.
    const name = /^ui:\/\/helix-wave3-[a-f0-9]{12}\/([a-z_]+)\.html$/.exec(uri)?.[1];
    return name && wavePanels.includes(name) ? name : undefined;
}
//# sourceMappingURL=legacy-panel-addresses.js.map