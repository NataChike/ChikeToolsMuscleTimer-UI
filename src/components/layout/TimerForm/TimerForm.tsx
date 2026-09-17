import { useState } from "react";

import { DragDropProvider } from "@dnd-kit/react";
import {
    PointerActivationConstraints,
    PointerSensor,
} from "@dnd-kit/dom";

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
    values: TimerFormValues;
    onChange: (values: TimerFormValues) => void;
};

export default function TimerForm({
    values,
    onChange,
}: TimerFormProps) {
    const [showStepModal, setShowStepModal] =
        useState(false);

    const [editingStep, setEditingStep] =
        useState<Step | null>(null);

    /**
     * フォームの一部を更新
     */
    const updateValues = (
        updates: Partial<TimerFormValues>
    ) => {
        onChange({
            ...values,
            ...updates,
        });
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

        const newSteps = values.steps.filter(
            (step) => step.id !== id
        );

        updateValues({
            steps: newSteps,
        });
    };

    /**
     * ステップコピー
     */
    const handleCopyStep = (id: string) => {
        const index = values.steps.findIndex(
            (step) => step.id === id
        );

        if (index === -1) {
            return;
        }

        const originalStep = values.steps[index];

        if (!originalStep) {
            return;
        }

        const copiedStep: Step = {
            ...originalStep,
            id: crypto.randomUUID(),
        };

        const newSteps = [...values.steps];

        // コピー元の直後に挿入
        newSteps.splice(
            index + 1,
            0,
            copiedStep
        );

        updateValues({
            steps: newSteps,
        });
    };

    /**
     * ステップ追加・編集
     */
    const handleSaveStep = (
        stepValues: StepFormValues
    ) => {
        let newSteps: Step[];

        if (editingStep) {
            newSteps = values.steps.map((step) =>
                step.id === editingStep.id
                    ? {
                        ...step,
                        ...stepValues,
                    }
                    : step
            );
        } else {
            const newStep: Step = {
                id: crypto.randomUUID(),
                ...stepValues,
            };

            newSteps = [
                ...values.steps,
                newStep,
            ];
        }

        updateValues({
            steps: newSteps,
        });

        setShowStepModal(false);
        setEditingStep(null);
    };

    /**
     * ステップモーダルを閉じる
     */
    const handleCloseStepModal = () => {
        setShowStepModal(false);
        setEditingStep(null);
    };

    /**
     * ドラッグ終了
     */
    const handleDragEnd = (event: any) => {
        if (event.canceled) {
            return;
        }

        const source = event.operation.source;
        const target = event.operation.target;

        if (!source || !target) {
            return;
        }

        // ドラッグ開始時の位置
        const oldIndex = source.initialIndex;

        // ドロップした位置
        const newIndex = target.index;

        if (
            typeof oldIndex !== "number" ||
            typeof newIndex !== "number" ||
            oldIndex === newIndex
        ) {
            return;
        }

        const updated = [...values.steps];

        const [movedStep] = updated.splice(
            oldIndex,
            1
        );

        if (!movedStep) {
            return;
        }

        updated.splice(
            newIndex,
            0,
            movedStep
        );

        onChange({
            ...values,
            steps: updated,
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
                        value={values.name}
                        onChange={(e) =>
                            updateValues({
                                name: e.target.value,
                            })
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
                        value={values.sets}
                        onChange={(e) =>
                            updateValues({
                                sets: Number(
                                    e.target.value
                                ),
                            })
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
                            value={
                                values.restMinutes
                            }
                            onChange={(e) =>
                                updateValues({
                                    restMinutes:
                                        Number(
                                            e.target.value
                                        ),
                                })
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
                            value={
                                values.restSeconds
                            }
                            onChange={(e) =>
                                updateValues({
                                    restSeconds:
                                        Number(
                                            e.target.value
                                        ),
                                })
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

                {values.steps.length > 0 && (
                    <DragDropProvider
                        sensors={(defaults) => [
                            ...defaults.filter(
                                (sensor) =>
                                    sensor !==
                                    PointerSensor
                            ),

                            PointerSensor.configure({
                                activationConstraints(
                                    event
                                ) {
                                    if (
                                        event.pointerType ===
                                        "touch"
                                    ) {
                                        return [
                                            new PointerActivationConstraints.Delay(
                                                {
                                                    value: 300,
                                                    tolerance: 8,
                                                }
                                            ),
                                        ];
                                    }

                                    return [
                                        new PointerActivationConstraints.Distance(
                                            {
                                                value: 4,
                                            }
                                        ),
                                    ];
                                },
                            }),
                        ]}
                        onDragEnd={handleDragEnd}
                    >
                        <div className="step-card-list mb-3">
                            {values.steps.map(
                                (
                                    step,
                                    index
                                ) => (
                                    <StepCard
                                        key={step.id}
                                        step={step}
                                        index={index}
                                        onEdit={() =>
                                            handleEditStep(step)
                                        }
                                        onCopy={() =>
                                            handleCopyStep(step.id)
                                        }
                                        onDelete={() =>
                                            handleDeleteStep(
                                                step.id
                                            )
                                        }
                                    />
                                )
                            )}
                        </div>
                    </DragDropProvider>
                )}

                <StepFormModal
                    show={showStepModal}
                    initialValues={
                        editingStep
                            ? {
                                name:
                                    editingStep.name,
                                minutes:
                                    editingStep.minutes,
                                seconds:
                                    editingStep.seconds,
                                memo:
                                    editingStep.memo,
                                restMinutes:
                                    editingStep.restMinutes,
                                restSeconds:
                                    editingStep.restSeconds,
                            }
                            : undefined
                    }
                    isEditing={
                        editingStep !== null
                    }
                    onHide={
                        handleCloseStepModal
                    }
                    onSave={
                        handleSaveStep
                    }
                />
            </div>
        </>
    );
}