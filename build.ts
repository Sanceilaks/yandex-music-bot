import { build } from "@sharkord/plugin-builder";
import { PLUGIN_SDK_VERSION } from "@sharkord/plugin-sdk";
import fs from "fs/promises";
import path from "path";

const assetsDir = path.join(import.meta.dir, "src/client/assets");
const introMp3Path = path.join(import.meta.dir, "src/server/assets/intro.mp3");

const writeCreditAssets = async (): Promise<void> => {
  const [icon, gif] = await Promise.all([
    fs.readFile(path.join(assetsDir, "yandex-music.svg")),
    fs.readFile(path.join(assetsDir, "bog-imgui.gif")),
  ]);
  const source = `const yandexIconUrl = "data:image/svg+xml;base64,${icon.toString("base64")}";
const godGifUrl = "data:image/gif;base64,${gif.toString("base64")}";

export { godGifUrl, yandexIconUrl };
`;

  await fs.writeFile(path.join(assetsDir, "credit-assets.ts"), source);
};

await writeCreditAssets();

const iconSvg = await fs.readFile(path.join(assetsDir, "yandex-music.svg"));
const yandexIconUrl = `data:image/svg+xml;base64,${iconSvg.toString("base64")}`;

await fs.writeFile(
  path.join(import.meta.dir, "src/server/logo-url.ts"),
  `const yandexIconUrl = "${yandexIconUrl}";\n\nexport { yandexIconUrl };\n`,
);

const introMp3 = await fs.readFile(introMp3Path);

await fs.writeFile(
  path.join(import.meta.dir, "src/server/intro-asset.ts"),
  `const introMp3Base64 = "${introMp3.toString("base64")}";\n\nexport { introMp3Base64 };\n`,
);

const pluginsPath = process.env.SHARKORD_PLUGINS_PATH;

const result = await build({
  sdkVersion: PLUGIN_SDK_VERSION,
});

if (pluginsPath) {
  const targetPath = path.join(pluginsPath, path.basename(result.outDir));

  await fs.rm(targetPath, { recursive: true, force: true });
  await fs.cp(result.outDir, targetPath, { recursive: true });

  console.log(`Copied the built plugin to ${targetPath}`);
}
