import type { PlayerQueueEntry } from "../contract";
import { CloseIcon, PlayIcon } from "./icons";
import { useUserName } from "./store";

const formatTrackCount = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return `${count} трек`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} трека`;
  }

  return `${count} треков`;
};

type QueueRowProps = {
  item: PlayerQueueEntry;
  isBusy: boolean;
  canJump: boolean;
  canRemove: boolean;
  onJump: (position: number) => void;
  onRemove: (position: number) => void;
};

const QueueRow = ({
  item,
  isBusy,
  canJump,
  canRemove,
  onJump,
  onRemove,
}: QueueRowProps) => {
  const addedBy = useUserName(item.invokerUserId);

  return (
    <li className="ym-row">
      <div className="ym-row-lead">
        <span className="ym-row-num">{item.position}</span>
        <button
          type="button"
          className="ym-ctrl ym-row-play"
          title="Играть сейчас"
          aria-label={`Играть сейчас: ${item.label}`}
          disabled={isBusy || !canJump}
          onClick={() => onJump(item.position)}
        >
          <PlayIcon size={14} />
        </button>
      </div>

      <div>
        <div className="ym-row-label">{item.label}</div>
        {addedBy ? <div className="ym-row-meta">Включил {addedBy}</div> : null}
      </div>

      <button
        type="button"
        className="ym-ctrl ym-row-remove"
        title="Убрать из очереди"
        aria-label={`Убрать из очереди: ${item.label}`}
        disabled={isBusy || !canRemove}
        onClick={() => onRemove(item.position)}
      >
        <CloseIcon />
      </button>
    </li>
  );
};

type QueueProps = {
  queue: PlayerQueueEntry[];
  isBusy: boolean;
  canJump: boolean;
  canRemove: boolean;
  onJump: (position: number) => void;
  onRemove: (position: number) => void;
};

const Queue = ({
  queue,
  isBusy,
  canJump,
  canRemove,
  onJump,
  onRemove,
}: QueueProps) => (
  <div className="ym-section">
    <div className="ym-section-head">
      <span className="ym-section-title">Дальше</span>
      <span className="ym-section-count">{formatTrackCount(queue.length)}</span>
    </div>

    <ol className="ym-list">
      {queue.map((item) => (
        <QueueRow
          key={`${item.position}-${item.label}`}
          item={item}
          isBusy={isBusy}
          canJump={canJump}
          canRemove={canRemove}
          onJump={onJump}
          onRemove={onRemove}
        />
      ))}
    </ol>
  </div>
);

export { Queue };
