import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MenuListModal from "../../components/layout/MenuListModal/MenuListModal";
import { useTimer } from "../../hooks/useTimer";
import { formatTime } from "../../utils/formatTime";
import {
    getActiveMenu,
    type WorkoutMenu,
} from "../../utils/menuStorage";
// import AdsenseLoader from "../../components/AdsenseLoader";

import "./Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();
    const [isMenuListModalOpen, setIsMenuListModalOpen] = useState(false);
    const [activeMenu, setActiveMenuState] = useState<WorkoutMenu | null>(null);

    useEffect(() => {
        setActiveMenuState(getActiveMenu());
    }, []);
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
    const currentStep = activeMenu?.steps[currentStepIndex];
    const nextStep = activeMenu?.steps[currentStepIndex + 1];
    const getTitle = () => {
        if (!activeMenu) return "メニュー未選択";
        if (status === "stepRest") return "ステップ後休憩";
        if (status === "rest") return "セット間休憩";
        if (status === "finished") return "トレーニング完了";
        return currentStep?.name ?? activeMenu.name;
    };
    const getNextStepName = () => {
        if (!activeMenu) {
            return "なし";
        }
        if (status === "stepRest") {
            if (currentStepIndex < activeMenu.steps.length - 1) {
                return activeMenu.steps[currentStepIndex + 1]?.name ?? "なし";
            }
            if (currentSet < activeMenu.sets) {
                return activeMenu.steps[0]?.name ?? "なし";
            }
            return "トレーニング完了";
        }
        if (status === "rest") {
            return activeMenu.steps[0]?.name ?? "なし";
        }
        if (nextStep) {
            return nextStep.name;
        }
        if (currentSet < activeMenu.sets) {
            return activeMenu.steps[0]?.name ?? "なし";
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
        {/*
            <AdsenseLoader />
            */}
            <div className="dashboard py-4">
                {/* =========================
                    ページ概要
                ========================== */}
                <section className="mb-4">
                    <h1 className="fw-bold mb-2">マッスルタイマー</h1>
                    <p className="mb-1">
                        セット数、種目、休憩時間などを組み合わせて、
                        自分専用のトレーニングメニューを作れる無料タイマーです。
                    </p>
                    <p className="small text-muted mb-0">
                        筋トレや自重トレーニング、サーキットトレーニングなどの
                        時間管理に利用できます。
                    </p>
                </section>

                {/* =========================
                    操作ボタン
                ========================== */}
                <div className="dashboard-header d-flex align-items-center justify-content-end gap-2 mb-3">
                    <button
                        className="ctBtn purpleBtn"
                        onClick={() => setIsMenuListModalOpen(true)}
                    >
                        メニュー呼び出し
                    </button>
                    <button
                        className="ctBtn grayBtn"
                        onClick={() => navigate("/setting")}
                    >
                        <i className="bi bi-gear-fill me-1" />
                        設定
                    </button>
                </div>

                {/* =========================
                    タイマー本体
                ========================== */}
                <section className="mb-5" aria-labelledby="timer-heading">
                    <div className="title d-flex align-items-center justify-content-center mb-2">
                        <h2 id="timer-heading">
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
                                {formatTime(remainingTime)}
                            </h3>
                        </div>
                        <div className="progress">
                            <div
                                className={`progress-bar ${
                                    status === "work" || status === "idle"
                                        ? "progress-bar-work"
                                        : status === "stepRest" ||
                                        status === "rest" ||
                                        status === "finished"
                                            ? "progress-bar-rest"
                                            : ""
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
                                            : currentStep?.memo?.trim() || ""}
                        </p>
                    </div>

                    <div className="dashboard-footer d-flex justify-content-center gap-2">
                        {!activeMenu ? (
                            <button
                                className="ctBtn yellowBtn"
                                onClick={() => setIsMenuListModalOpen(true)}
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
                </section>

                {/* =========================
                    使い方
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-4">
                        マッスルタイマーの使い方
                    </h2>
                    <h3 className="h5">
                        1. トレーニングメニューを作成
                    </h3>
                    <p>
                        「設定」からトレーニングメニューを作成します。
                        セット数や各ステップの時間、休憩時間などを
                        自分のトレーニング内容に合わせて設定できます。
                    </p>
                    <h3 className="h5 mt-4">
                        2. 使用するメニューを選択
                    </h3>
                    <p>
                        「メニュー呼び出し」から、
                        保存しているトレーニングメニューを選択します。
                    </p>
                    <h3 className="h5 mt-4">
                        3. タイマーを開始
                    </h3>
                    <p>
                        「開始」を押すと、
                        設定したメニューに沿ってタイマーが進みます。
                        現在のセット、次のステップ、残り時間を画面で確認できます。
                    </p>
                    <h3 className="h5 mt-4">
                        4. 必要に応じて一時停止・再開
                    </h3>
                    <p>
                        トレーニング途中で止めたい場合は一時停止できます。
                        再開すると、その続きからタイマーを進められます。
                    </p>
                </section>

                {/* =========================
                    機能説明
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-3">
                        マッスルタイマーでできること
                    </h2>
                    <div className="row g-3">
                        <div className="col-md-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h3 className="h5">
                                        自分専用のメニュー作成
                                    </h3>
                                    <p className="mb-0">
                                        トレーニング内容に合わせて、
                                        セット数やステップを自由に設定できます。
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h3 className="h5">
                                        ステップごとの時間管理
                                    </h3>
                                    <p className="mb-0">
                                        種目や動作ごとに時間を設定して、
                                        順番にタイマーを進められます。
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h3 className="h5">
                                        休憩時間もまとめて管理
                                    </h3>
                                    <p className="mb-0">
                                        ステップ間やセット間の休憩も
                                        メニューの流れの中で管理できます。
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* =========================
                    利用例
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-3">
                        こんなトレーニングに使えます
                    </h2>
                    <p>
                        マッスルタイマーは、
                        決まった時間や順番でトレーニングを進めたい場面に向いています。
                    </p>
                    <ul>
                        <li>筋力トレーニングのセット間休憩</li>
                        <li>腕立て伏せやスクワットなどの自重トレーニング</li>
                        <li>複数種目を続けて行うサーキットトレーニング</li>
                        <li>一定時間ごとに種目を切り替えるトレーニング</li>
                    </ul>
                </section>

                {/* =========================
                    休憩時間の考え方
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-3">
                        休憩時間は自分のメニューに合わせて設定
                    </h2>
                    <p>
                        トレーニングの休憩時間は、
                        種目や運動強度、目的によって変わります。
                    </p>
                    <p>
                        マッスルタイマーでは特定の休憩時間を固定するのではなく、
                        自分のトレーニング内容に合わせて
                        ステップ間やセット間の時間を設定できます。
                    </p>
                    <p>
                        毎回時計を確認する手間を減らし、
                        あらかじめ作成したメニューに沿って
                        トレーニングを進めるための補助として利用できます。
                    </p>
                </section>

                {/* =========================
                    FAQ
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-4">
                        よくある質問
                    </h2>
                    <div className="accordion" id="muscleTimerFaq">
                        <div className="accordion-item">
                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#muscleFaq1"
                                >
                                    自分でトレーニングメニューを作れますか？
                                </button>
                            </h3>
                            <div
                                id="muscleFaq1"
                                className="accordion-collapse collapse show"
                                data-bs-parent="#muscleTimerFaq"
                            >
                                <div className="accordion-body">
                                    はい。
                                    設定画面からセット数や各ステップを設定し、
                                    自分のトレーニング内容に合わせたメニューを作成できます。
                                </div>
                            </div>
                        </div>

                        <div className="accordion-item">
                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button collapsed"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#muscleFaq2"
                                >
                                    セット間の休憩も設定できますか？
                                </button>
                            </h3>
                            <div
                                id="muscleFaq2"
                                className="accordion-collapse collapse"
                                data-bs-parent="#muscleTimerFaq"
                            >
                                <div className="accordion-body">
                                    はい。
                                    トレーニングメニューに合わせて、
                                    セット間の休憩時間を設定できます。
                                </div>
                            </div>
                        </div>

                        <div className="accordion-item">
                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button collapsed"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#muscleFaq3"
                                >
                                    ステップごとに別の時間を設定できますか？
                                </button>
                            </h3>
                            <div
                                id="muscleFaq3"
                                className="accordion-collapse collapse"
                                data-bs-parent="#muscleTimerFaq"
                            >
                                <div className="accordion-body">
                                    はい。
                                    種目や動作に合わせて、
                                    ステップごとに時間を設定できます。
                                </div>
                            </div>
                        </div>

                        <div className="accordion-item">
                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button collapsed"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#muscleFaq4"
                                >
                                    スマートフォンでも使えますか？
                                </button>
                            </h3>
                            <div
                                id="muscleFaq4"
                                className="accordion-collapse collapse"
                                data-bs-parent="#muscleTimerFaq"
                            >
                                <div className="accordion-body">
                                    はい。
                                    スマートフォン、タブレット、PCのブラウザから利用できます。
                                </div>
                            </div>
                        </div>

                        <div className="accordion-item">
                            <h3 className="accordion-header">
                                <button
                                    className="accordion-button collapsed"
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#muscleFaq5"
                                >
                                    無料で利用できますか？
                                </button>
                            </h3>
                            <div
                                id="muscleFaq5"
                                className="accordion-collapse collapse"
                                data-bs-parent="#muscleTimerFaq"
                            >
                                <div className="accordion-body">
                                    はい。
                                    マッスルタイマーは無料で利用できます。
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* =========================
                    注意事項
                ========================== */}
                <section className="py-4 border-top">
                    <h2 className="h3 mb-3">
                        利用上の注意
                    </h2>
                    <p>
                        マッスルタイマーは、
                        トレーニング中の時間管理を補助するためのツールです。
                    </p>
                    <p>
                        運動内容や休憩時間は、
                        ご自身の体力やトレーニング内容に合わせて設定してください。
                    </p>
                    <p>
                        体調に異変を感じた場合は、
                        タイマーの進行にかかわらず運動を中止してください。
                    </p>
                </section>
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
