import {
  Permission,
  PluginSlot,
  type UnloadPluginContext,
} from "@sharkord/plugin-sdk";
import { cleanupChannel, requestChannelStop } from "./channel-runtime";
import type { PlaybackSettings, TMusicContext } from "./context";
import { downloadBinary, isBinaryDownloading } from "./downloads";
import { noteFfmpegDownloadFinished, prepareFfmpeg } from "./ffmpeg-status";
import { prepareIntroFile } from "./intro";
import { setDataDir } from "./paths";
import { clearAllChannelStates, getChannelIds, getExistingState } from "./player-state";
import { registerPlayerActions } from "./register-actions";
import { invalidatePlaybackSession } from "./session";

const onLoad = async (ctx: TMusicContext) => {
  setDataDir(ctx.dataPath);
  prepareFfmpeg(ctx.logger);

  try {
    await prepareIntroFile();
  } catch (error) {
    ctx.logger.error(
      "Failed to write the intro",
      error instanceof Error ? error.message : error,
    );
  }

  ctx.logger.log("Yandex Music loaded");
  ctx.ui.enable({ [PluginSlot.TOPBAR_RIGHT]: Permission.JOIN_VOICE_CHANNELS });

  const settings = await ctx.settings.register([
    {
      key: "token",
      name: "OAuth-токен",
      description:
        "Токен аккаунта Яндекс Музыки. Уходит только на api.music.yandex.net и на CDN Яндекса, который вернул сам API.",
      type: "secret",
      defaultValue: "",
    },
    {
      key: "bitrate",
      name: "Bitrate",
      description: "Битрейт Opus в голосовом канале",
      type: "string",
      defaultValue: "128k",
    },
  ] as const);

  const getPlaybackSettings = (): PlaybackSettings => {
    const token = settings.get("token").trim();

    if (!token) {
      throw new Error(
        "В настройках плагина не задан OAuth-токен Яндекс Музыки.",
      );
    }

    return { token, bitrate: settings.get("bitrate") };
  };

  ctx.events.on("voice:runtime_closed", ({ channelId }) => {
    requestChannelStop(ctx, channelId, true);
  });

  registerPlayerActions(ctx, getPlaybackSettings);

  ctx.commands.register({
    name: "update-ffmpeg",
    description: "Downloads the latest ffmpeg build",
    requires: Permission.MANAGE_PLUGINS,
    executes: async () => {
      if (isBinaryDownloading()) {
        return "ffmpeg уже скачивается. Смотри логи плагина.";
      }

      downloadBinary(ctx.logger)
        .then(async () => {
          ctx.logger.log("Updated ffmpeg");
          await noteFfmpegDownloadFinished();
        })
        .catch((error: unknown) => {
          ctx.logger.error(
            "Failed to update ffmpeg",
            error instanceof Error ? error.message : error,
          );
        });

      return "Качаю свежий ffmpeg. Прогресс в логах плагина.";
    },
  });
};

const onUnload = (ctx: UnloadPluginContext) => {
  invalidatePlaybackSession();

  for (const channelId of getChannelIds()) {
    const state = getExistingState(channelId);

    if (state) {
      state.ffmpegEpoch += 1;
      state.endAction = "stop";
      state.skipWaiters = 0;
    }

    cleanupChannel(ctx, channelId);
  }

  clearAllChannelStates();
  ctx.logger.log("Yandex Music unloaded");
};

export { onLoad, onUnload };
