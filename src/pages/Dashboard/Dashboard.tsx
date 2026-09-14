import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MenuListModal from "../../components/layout/MenuListModal/MenuListModal";
import { useTimer } from "../../hooks/useTimer";
import { formatTime } from "../../utils/formatTime";
import {
    getActiveMenu,
    type WorkoutMenu,
} from "../../utils/menuStorage";

import "./Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [isMenuListModalOpen, setIsMenuListModalOpen] =
        useState(false);

    const [activeMenu, setActiveMenu] =
        useState<WorkoutMenu | null>(
            () => getActiveMenu()
        );

    const {
        currentSet,
        currentStepIndex,
        remainingTime,
        percentage,
        isRunning,
        status,
        start,
        pause,
        reset,
        restart,
    } = useTimer(activeMenu);

    /*
     * 現在のステップ
     */
    const currentStep =
        activeMenu?.steps[currentStepIndex];

    /*
     * 次のステップ
     */
    const nextStep =
        activeMenu?.steps[currentStepIndex + 1];

    /*
     * メニュー選択
     */
    const handleSelectMenu = (
        menu: WorkoutMenu
    ) => {
        setActiveMenu(menu);
        setIsMenuListModalOpen(false);
    };

    /*
     * 表示するタイトル
     */
    const getTitle = () => {
        if (!activeMenu) {
            return "メニュー未選択";
        }

        if (status === "stepRest") {
            return "ステップ後休憩";
        }

        if (status === "rest") {
            return "セット間休憩";
        }

        if (status === "finished") {
            return "トレーニング完了";
        }

        return currentStep?.name ??
            activeMenu.name;
    };

    /*
     * 次のステップ表示
     */
    const getNextStepName = () => {
        if (!activeMenu) {
            return "なし";
        }

        if (status === "stepRest") {
            /*
            * ステップ後休憩中は
            * 次に始まるステップを表示
            */
            if (
                currentStepIndex <
                activeMenu.steps.length - 1
            ) {
                return activeMenu.steps[
                    currentStepIndex + 1
                ]?.name ?? "なし";
            }

            /*
            * 最後のステップ後なら
            * 次セットのステップ1
            * または完了
            */
            if (
                currentSet <
                activeMenu.sets
            ) {
                return activeMenu.steps[0]?.name ??
                    "なし";
            }

            return "トレーニング完了";
        }

        if (status === "rest") {
            return activeMenu.steps[0]?.name ??
                "なし";
        }

        if (nextStep) {
            return nextStep.name;
        }

        /*
         * 現在のステップが最後なら、
         * 次セットの最初のステップ
         */
        if (
            currentSet <
            activeMenu.sets
        ) {
            return activeMenu.steps[0]?.name ??
                "なし";
        }

        return "なし";
    };

    const handleEditMenu = (menu: WorkoutMenu) => {
        navigate("/setting", {
            state: {
            editMenu: menu,
            },
        });
    };

    return (
        <>
            <div className="dashboard py-4">
                <div className="dashboard-header d-flex align-items-center justify-content-end gap-2">

                    <button
                        className="ctBtn purpleBtn"
                        onClick={() =>
                            setIsMenuListModalOpen(true)
                        }
                    >
                        メニュー呼び出し
                    </button>

                    <button
                        className="ctBtn grayBtn"
                        onClick={() =>
                            navigate("/setting")
                        }
                    >
                        <i className="bi bi-gear-fill me-1" />
                        設定
                    </button>
                </div>

                <div className="title d-flex align-items-center justify-content-center mb-2">
                    <h2>
                        {activeMenu
                            ? activeMenu.name
                            : "メニュー未選択"}
                    </h2>
                </div>

                {activeMenu && (
                    <div className="text-center mb-3">
                        <div className="fw-semibold">
                            {getTitle()}
                        </div>
                    </div>
                )}

                <div className="timer card d-flex flex-column p-3 mb-2">
                    <div className="time mb-2 text-center">
                        <h3>
                            {formatTime(
                                remainingTime
                            )}
                        </h3>
                    </div>

                    <div className="progress">
                        <div
                            className={`progress-bar ${
                                status === "work" || status === "idle"? "progress-bar-work" :
                                status === "stepRest" || status === "rest" || status==="finished" ? "progress-bar-rest" :
                                ""
                            }`}
                            style={{
                                width: `${percentage}%`,
                            }}
                        />
                    </div>
                </div>

                <div className="work-status d-flex mb-2 text-center">

                    <div className="card p-3 flex-fill">
                        <div className="card-header">
                            セット
                        </div>

                        <div className="card-body">
                            {activeMenu
                                ? `${currentSet} / ${activeMenu.sets}`
                                : "-"}
                        </div>
                    </div>

                    <div className="card p-3 flex-fill">
                        <div className="card-header">
                            次のステップ
                        </div>

                        <div className="card-body">
                            {getNextStepName()}
                        </div>
                    </div>

                </div>

                <div className="memo card mb-2">
                    <p className="memo-text mb-0">
                        {!activeMenu
                            ? "タイマーを設定、もしくはメニューを選択してください。"
                                : status === "stepRest"
                                    ? "次のステップに向けて休憩してください"
                                        : status === "rest"
                                            ? "次のセットに向けて休憩してください"
                                                : status === "finished"
                                                    ? "トレーニング完了！"
                                                        : ""}
                    </p>
                </div>

                <div className="dashboard-footer d-flex justify-content-center gap-2">

                    {!activeMenu ? (
                        <button
                            className="ctBtn yellowBtn"
                            onClick={() =>
                                setIsMenuListModalOpen(true)
                            }
                        >
                            メニューを選択
                        </button>
                    ) : status === "finished" ? (
                        <button
                            className="ctBtn yellowBtn ctBtnWide"
                            onClick={restart}
                        >
                            最初から
                        </button>
                    ) : !isRunning ? (
                        <button
                            className="ctBtn yellowBtn ctBtnWide"
                            onClick={start}
                        >
                            {status === "idle"
                                ? "開始"
                                : "再開"}
                        </button>
                    ) : (
                        <>
                            <button
                                className="ctBtn purpleBtn"
                                onClick={pause}
                            >
                                一時停止
                            </button>

                            <button
                                className="ctBtn purpleBtn"
                                onClick={reset}
                            >
                                リセット
                            </button>
                        </>
                    )}
                </div>
            </div>

            {isMenuListModalOpen && (
                <MenuListModal
                    onClose={() => setIsMenuListModalOpen(false)}
                    onEdit={handleEditMenu}
                    onCreate={() => navigate("/setting")}
                />
            )}
        </>
    );
}