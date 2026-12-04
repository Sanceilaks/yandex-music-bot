import path from "path";

let dataDir = "";

const setDataDir = (value: string): void => {
  dataDir = value;
};

const getDataDir = (): string => dataDir;

const getBinDir = (): string => path.join(dataDir, "bin");

const getDownloadDir = (): string => path.join(dataDir, "downloads");

const getFfmpegBinaryPath = (): string =>
  path.join(getBinDir(), process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");

export { getBinDir, getDataDir, getDownloadDir, getFfmpegBinaryPath, setDataDir };
