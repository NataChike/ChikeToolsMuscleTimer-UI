import { useEffect, useRef, useState } from "react";
import StepFormModal from "../StepFormModal/StepFormModal";
import StepCard, { type Step } from "../StepCard/StepCard";
import type { StepFormValues } from "../StepFormModal/StepForm/StepForm";

export type TimerFormValues = {
    name: string;
    sets: number;
    restMinutes: number;
    restSeconds: number;
    steps: Step[];
};

type TimerFormProps = {
    initialValues?: TimerFormValues;
    onChange?: (values: TimerFormValues) => void;
};

export default function TimerForm({
    initialValues,
    onChange,
}: TimerFormProps) {
    const [showStepModal, setShowStepModal] = useState(false);

    const [name, setName] = useState(initialValues?.name ?? "");
    const [sets, setSets] = useState(initialValues?.sets ?? 1);
    const [restMinutes, setRestMinutes] = useState(
        initialValues?.restMinutes ?? 0
    );
    const [restSeconds, setRestSeconds] = useState(
        initialValues?.restSeconds ?? 0
    );
    const [steps, setSteps] = useState<Step[]>(
        initialValues?.steps ?? []
    );
    useEffect(() => {
        setName(initialValues?.name ?? "");
        setSets(initialValues?.sets ?? 1);
        setRestMinutes(initialValues?.restMinutes ?? 0);
        setRestSeconds(initialValues?.restSeconds ?? 0);
        setSteps(initialValues?.steps ?? []);
    }, [initialValues]);
    // 現在編集しているステップ
    const [editingStep, setEditingStep] = useState<Step | null>(null);

    const dragItemIndex = useRef<number | null>(null);
    const dragOverItemIndex = useRef<number | null>(null);

    const notifyChange = (
        nextValues: Partial<TimerFormValues>
    ) => {
        const values: TimerFormValues = {
            name,
            sets,
            restMinutes,
            restSeconds,
            steps,
            ...nextValues,
        };

        onChange?.(values);
    };

    const handleNameChange = (value: string) => {
        setName(value);
        notifyChange({ name: value });
    };

    const handleSetsChange = (value: number) => {
        setSets(value);
        notifyChange({ sets: value });
    };

    const handleRestMinutesChange = (value: number) => {
        setRestMinutes(value);
        notifyChange({ restMinutes: value });
    };

    const handleRestSecondsChange = (value: number) => {
        setRestSeconds(value);
        notifyChange({ restSeconds: value });
    };

    /**
     * ステップ追加モーダルを開く
     */
    const handleAddStep = () => {
        setEditingStep(null);
        setShowStepModal(true);
    };

    /**
     * ステップ編集モーダルを開く
     */
    const handleEditStep = (step: Step) => {
        setEditingStep(step);
        setShowStepModal(true);
    };

    /**
     * ステップ削除
     */
    const handleDeleteStep = (id: string) => {
        const confirmed = window.confirm(
            "このステップを削除しますか？"
        );

        if (!confirmed) {
            return;
        }

        const newSteps = steps.filter(
            (step) => step.id !== id
        );

        setSteps(newSteps);
        notifyChange({ steps: newSteps });
    };

    /**
     * ステップ保存
     *
     * editingStep があれば編集、
     * なければ新規追加
     */
    const handleSaveStep = (values: StepFormValues) => {
        let newSteps: Step[];

        if (editingStep) {
            // 既存ステップを編集
            newSteps = steps.map((step) =>
                step.id === editingStep.id
                    ? {
                        ...step,
                        ...values,
                    }
                    : step
            );
        } else {
            // 新しいステップを追加
            const newStep: Step = {
                id: crypto.randomUUID(),
                ...values,
            };

            newSteps = [...steps, newStep];
        }

        setSteps(newSteps);
        notifyChange({ steps: newSteps });

        setShowStepModal(false);
        setEditingStep(null);
    };

    const handleCloseStepModal = () => {
        setShowStepModal(false);
        setEditingStep(null);
    };

    const handleDragStart = (index: number) => {
        dragItemIndex.current = index;
    };

    const handleDragEnter = (index: number) => {
        dragOverItemIndex.current = index;
    };

    const handleDragEnd = () => {
        const from = dragItemIndex.current;
        const to = dragOverItemIndex.current;

        dragItemIndex.current = null;
        dragOverItemIndex.current = null;

        if (
            from === null ||
            to === null ||
            from === to
        ) {
            return;
        }

        setSteps((prev) => {
            const updated = [...prev];
            const [draggedStep] = updated.splice(from, 1);

            if (!draggedStep) {
                return prev;
            }

            updated.splice(to, 0, draggedStep);

            notifyChange({ steps: updated });

            return updated;
        });
    };

    return (
        <>
            <div className="timer-form card p-4 shadow-sm mb-3">
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">
                        ワークアウト名
                    </label>

                    <input
                        type="text"
                        className="form-control"
                        value={name}
                        onChange={(e) =>
                            handleNameChange(e.target.value)
                        }
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">
                        セット数
                    </label>

                    <input
                        type="number"
                        className="form-control"
                        min="1"
                        max="99"
                        value={sets}
                        onChange={(e) =>
                            handleSetsChange(
                                Number(e.target.value)
                            )
                        }
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">
                        セット間休憩時間
                    </label>

                    <div className="input-group">
                        <input
                            type="number"
                            min="0"
                            max="99"
                            className="form-control"
                            value={restMinutes}
                            onChange={(e) =>
                                handleRestMinutesChange(
                                    Number(e.target.value)
                                )
                            }
                        />

                        <span className="input-group-text">
                            分
                        </span>

                        <input
                            type="number"
                            min="0"
                            max="59"
                            className="form-control"
                            value={restSeconds}
                            onChange={(e) =>
                                handleRestSecondsChange(
                                    Number(e.target.value)
                                )
                            }
                        />

                        <span className="input-group-text">
                            秒
                        </span>
                    </div>
                </div>

                <div className="mb-3">
                    <button
                        type="button"
                        className="ctBtn w-100 yellowBtn"
                        onClick={handleAddStep}
                    >
                        ステップ追加
                    </button>
                </div>

                {steps.length > 0 && (
                    <div className="step-card-list mb-3">
                        {steps.map((step, index) => (
                            <StepCard
                                key={step.id}
                                step={step}
                                index={index}
                                onEdit={() => handleEditStep(step)}
                                onDelete={() =>
                                    handleDeleteStep(step.id)
                                }
                                onDragStart={handleDragStart}
                                onDragEnter={handleDragEnter}
                                onDragEnd={handleDragEnd}
                            />
                        ))}
                    </div>
                )}

                <StepFormModal
                    show={showStepModal}
                    initialValues={
                        editingStep
                            ? {
                                name: editingStep.name,
                                minutes: editingStep.minutes,
                                seconds: editingStep.seconds,
                                memo: editingStep.memo,
                                restMinutes:
                                    editingStep.restMinutes,
                                restSeconds:
                                    editingStep.restSeconds,
                            }
                            : undefined
                    }
                    isEditing={editingStep !== null}
                    onHide={handleCloseStepModal}
                    onSave={handleSaveStep}
                />
            </div>
        </>
    );
}
