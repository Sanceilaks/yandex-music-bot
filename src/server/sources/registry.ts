import type {
  LoadedTracks,
  MusicSourceId,
  PlayableTrack,
  PlaybackCredentials,
  ResolvedAudio,
} from "./types";
import { yandexSource } from "./yandex";

const sources = [yandexSource];

const selectSource = (query: string, _sourceId: string | undefined): MusicSourceId => {
  const trimmed = query.trim();

  if (!trimmed) throw new Error("Нужен запрос или ссылка на трек.");

  const owner = sources.find((source) => source.claim(trimmed));

  if (owner) return owner.id;

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    throw new Error("Эту ссылку я не понимаю. Нужна Яндекс Музыка.");
  }

  return yandexSource.id;
};

const resolveMusic = (
  query: string,
  sourceId: string | undefined,
  credentials: PlaybackCredentials,
): Promise<LoadedTracks> => {
  const id = selectSource(query, sourceId);
  const source = sources.find((candidate) => candidate.id === id) ?? yandexSource;

  return source.resolve(query, credentials);
};

const openTrackAudio = async (
  track: PlayableTrack & { localFilePath?: string },
  credentials: PlaybackCredentials,
): Promise<ResolvedAudio> => {
  if (track.localFilePath) {
    return {
      url: track.localFilePath,
      preview: false,
      decryptionKey: null,
      codec: track.localFilePath.endsWith(".ogg") ? "ogg" : "mp3",
      remove: null,
    };
  }

  const source = sources.find((candidate) => candidate.id === track.sourceId);

  if (!source) throw new Error("Неизвестный источник трека.");

  const audio = await source.openAudio(track, credentials);

  return { ...audio, remove: audio.remove ?? null };
};

export { openTrackAudio, resolveMusic, selectSource };
