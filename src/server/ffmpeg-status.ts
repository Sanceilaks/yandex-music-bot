import type { PluginContext } from "@sharkord/plugin-sdk";
import { ensureFfmpeg, ffmpegIsPresent } from "./downloads";

type TFfmpegLogger = Pick<PluginContext["logger"], "log" | "error">;

let ffmpegReady = false;
let ffmpegInitError: Error | null = null;

const prepareFfmpeg = (logger: TFfmpegLogger): void => {
  ffmpegReady = false;
  ffmpegInitError = null;

  ensureFfmpeg(logger)
    .then(() => {
      ffmpegReady = true;
      logger.log("ffmpeg is ready");
    })
    .catch((error: unknown) => {
      ffmpegInitError = error instanceof Error ? error : new Error(String(error));
      logger.error("Failed to prepare ffmpeg", ffmpegInitError.message);
    });
};

const assertFfmpegReady = async (): Promise<void> => {
  if (ffmpegInitError) {
    throw new Error(`ffmpeg не подготовился: ${ffmpegInitError.message}`);
  }

  if (ffmpegReady || (await ffmpegIsPresent())) {
    ffmpegReady = true;

    return;
  }

  throw new Error("ffmpeg ещё скачивается. Попробуй через минуту.");
};

const noteFfmpegDownloadFinished = async (): Promise<void> => {
  ffmpegInitError = null;
  ffmpegReady = await ffmpegIsPresent();
};

export { assertFfmpegReady, noteFfmpegDownloadFinished, prepareFfmpeg };
