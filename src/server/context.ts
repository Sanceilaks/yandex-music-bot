import type { PluginContext } from "@sharkord/plugin-sdk";
import type { TSharkord } from "../contract";

type TMusicContext = PluginContext<TSharkord>;

type TCleanupContext = Pick<TMusicContext, "logger"> &
  Partial<Pick<TMusicContext, "push">>;

type PlaybackSettings = {
  bitrate: string;
  token: string;
};

export type { PlaybackSettings, TCleanupContext, TMusicContext };
