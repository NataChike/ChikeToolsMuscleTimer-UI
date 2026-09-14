import { formatTime } from "../../../utils/formatTime";
import "./StepCard.css";

export type Step = {
    id: string;
    name: string;
    minutes: number;
    seconds: number;
    memo: string;
    restMinutes: number;
    restSeconds: number;
};

type StepCardProps = {
    step: Step;
    index: number;
    onEdit: () => void;
    onDelete: () => void;
    onDragStart: (index: number) => void;
    onDragEnter: (index: number) => void;
    onDragEnd: () => void;
};

export default function StepCard({
    step,
    index,
    onEdit,
    onDelete,
    onDragStart,
    onDragEnter,
    onDragEnd,
}: StepCardProps) {
    const totalSeconds =
        step.minutes * 60 + step.seconds;

    const restTotalSeconds =
        step.restMinutes * 60 + step.restSeconds;

    return (
        <div
            className="step-card card mb-2"
            draggable
            onDragStart={() => onDragStart(index)}
            onDragEnter={() => onDragEnter(index)}
            onDragEnd={onDragEnd}
            onDragOver={(e) => e.preventDefault()}
        >
            <div className="d-flex align-items-center gap-2 p-2">
                <i
                    className="bi bi-list step-card-handle"
                    aria-hidden="true"
                    title="ドラッグして並び替え"
                />

                <div className="flex-grow-1 min-width-0">
                    <div className="step-card-name text-truncate">
                        {step.name}
                    </div>

                    <div className="small text-muted">
                        <span>
                            ステップ {formatTime(totalSeconds)}
                        </span>

                        {restTotalSeconds > 0 && (
                            <>
                            <span className="mx-2">/</span>
                            <span>
                                休憩 {formatTime(restTotalSeconds)}
                            </span>
                            </>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    className="ctBtn ctBtnOutlineGray ctBtnSm"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                    }}
                >
                    編集
                </button>

                <button
                    type="button"
                    className="ctBtn ctBtnOutlineRed ctBtnSm"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                >
                    削除
                </button>
            </div>
        </div>
    );
}