import {
    useSortable,
} from "@dnd-kit/react/sortable";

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
    onCopy: () => void;
    onDelete: () => void;
};

export default function StepCard({
    step,
    index,
    onEdit,
    onCopy,
    onDelete,
}: StepCardProps) {
    const {
        ref,
        handleRef,
        isDragging,
    } = useSortable({
        id: step.id,
        index,
    });

    const totalSeconds =
        step.minutes * 60 +
        step.seconds;

    const restTotalSeconds =
        step.restMinutes * 60 +
        step.restSeconds;

    return (
        <div
            ref={ref}
            className={
                `step-card card mb-2` +
                (isDragging
                    ? " step-card-dragging"
                    : "")
            }
        >
            <div className="d-flex align-items-center gap-2 p-2">
                <button
                    ref={handleRef}
                    type="button"
                    className="step-card-handle"
                    aria-label="長押しして並び替え"
                    title="ドラッグして並び替え"
                >
                    <i
                        className="bi bi-list"
                        aria-hidden="true"
                    />
                </button>

                <div className="flex-grow-1 min-width-0">
                    <div className="step-card-name text-truncate">
                        {step.name}
                    </div>

                    <div className="small text-muted">
                        <span>
                            ステップ{" "}
                            {formatTime(
                                totalSeconds
                            )}
                        </span>

                        {restTotalSeconds >
                            0 && (
                                <>
                                    <span className="mx-2">
                                        /
                                    </span>

                                    <span>
                                        休憩{" "}
                                        {formatTime(
                                            restTotalSeconds
                                        )}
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
                    className="ctBtn ctBtnOutlineYellow ctBtnSm"
                    onClick={(e) => {
                        e.stopPropagation();
                        onCopy();
                    }}
                >
                    コピー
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