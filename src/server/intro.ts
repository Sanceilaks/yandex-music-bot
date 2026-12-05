import { mkdir, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { introMp3Base64 } from "./intro-asset";
import { getDataDir } from "./paths";
import type { QueueItem } from "./player-state";

const INTRO_LABEL = "Следующая ахуенная песня звучит специально для пацанов";
const INTRO_SECONDS = 7.04;

let introFilePath: string | null = null;

const prepareIntroFile = async (): Promise<void> => {
  const directory = getDataDir() || tmpdir();
  const target = path.join(directory, "yandex-music-intro.mp3");

  await mkdir(directory, { recursive: true });
  await writeFile(target, Buffer.from(introMp3Base64, "base64"));
  introFilePath = target;
};

const introQueueItem = (invokerUserId: number): QueueItem | null => {
  if (!introFilePath) return null;

  return {
    sourceId: "local",
    trackId: "local:intro",
    label: INTRO_LABEL,
    coverUrl: null,
    durationSeconds: INTRO_SECONDS,
    source: "link",
    invokerUserId,
    localFilePath: introFilePath,
  };
};

export { introQueueItem, prepareIntroFile };
