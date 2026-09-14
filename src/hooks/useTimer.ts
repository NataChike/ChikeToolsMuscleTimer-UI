import { useEffect, useRef, useState } from "react";
import type { WorkoutMenu } from "../utils/menuStorage";

type TimerStatus =
    | "idle"
    | "work"
    | "stepRest"
    | "rest"
    | "finished";

/**
 * Web Audio APIで電子音を鳴らす
 */
const playBeep = (
    frequency: number,
    duration: number,
    delay = 0
) => {
    window.setTimeout(() => {
        const AudioContext =
            window.AudioContext ||
            (
                window as typeof window & {
                    webkitAudioContext?: typeof window.AudioContext;
                }
            ).webkitAudioContext;

        if (!AudioContext) {
            return;
        }

        const audioContext = new AudioContext();

        const oscillator =
            audioContext.createOscillator();

        const gainNode =
            audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gainNode.gain.setValueAtTime(
            0.0001,
            audioContext.currentTime
        );

        gainNode.gain.exponentialRampToValueAtTime(
            0.25,
            audioContext.currentTime + 0.01
        );

        gainNode.gain.exponentialRampToValueAtTime(
            0.0001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(
            audioContext.currentTime + duration
        );

        oscillator.onended = () => {
            audioContext.close();
        };
    }, delay);
};

/**
 * ステップ終了音
 */
const playStepEndSound = () => {
    playBeep(880, 0.15);
};

/**
 * セット間休憩開始音
 *
 * ピッ → ピッ
 */
const playRestStartSound = () => {
    playBeep(660, 0.18);
    playBeep(880, 0.18, 220);
};

/**
 * トレーニング完了音
 *
 * ピッ → ピッ → ピーーッ
 */
const playFinishedSound = () => {
    playBeep(660, 0.15);
    playBeep(880, 0.15, 220);
    playBeep(1046, 0.4, 440);
};

/**
 * 3秒前カウントダウン音
 */
const playCountdownSound = () => {
    playBeep(1000, 0.08);
};


export function useTimer(menu: WorkoutMenu | null) {
    const getStepTime = (stepIndex: number) => {
        const step = menu?.steps[stepIndex];

        if (!step) {
            return 0;
        }

        return (
            step.minutes * 60 +
            step.seconds
        );
    };

    const getRestTime = () => {
        if (!menu) {
            return 0;
        }

        return (
            menu.restMinutes * 60 +
            menu.restSeconds
        );
    };

    const getStepRestTime = (stepIndex: number) => {
        const step = menu?.steps[stepIndex];
        if (!step) {
            return 0;
        }

        return (
            step.restMinutes * 60 +
            step.restSeconds
        );
    };

    const [currentSet, setCurrentSet] = useState(1);

    const [currentStepIndex, setCurrentStepIndex] =
        useState(0);

    const [remainingTime, setRemainingTime] =
        useState(() => getStepTime(0));

    const [totalTime, setTotalTime] =
        useState(() => getStepTime(0));

    const [isRunning, setIsRunning] =
        useState(false);

    const [status, setStatus] =
        useState<TimerStatus>("idle");

    /*
     * タイマーの多重実行を防ぐためのref
     */
    const isTransitioningRef =
        useRef(false);

    /*
    * 3秒前カウントダウン音の重複防止
    */
    const countdownRef = useRef<number | null>(null);

    /*
     * メニュー変更時
     */
    useEffect(() => {
        const firstStepTime =
            getStepTime(0);

        setCurrentSet(1);
        setCurrentStepIndex(0);
        setRemainingTime(firstStepTime);
        setTotalTime(firstStepTime);
        setIsRunning(false);

        setStatus(
            menu && menu.steps.length > 0
                ? "idle"
                : "finished"
        );

        isTransitioningRef.current = false;
    }, [menu]);

    /*
     * カウントダウン
     */
    useEffect(() => {
        if (!isRunning || !menu) {
            return;
        }

        const timer = window.setInterval(() => {
            setRemainingTime((prev) => {
                if (prev > 1) {
                    return prev - 1;
                }

                /*
                 * 0秒になったので次へ進む
                 */
                handleTimeUp();

                return 0;
            });
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, [
        isRunning,
        menu,
        currentSet,
        currentStepIndex,
        status,
    ]);

    /*
    * 3秒前カウントダウン音
    */
    useEffect(() => {
        if (!isRunning || !menu) {
            return;
        }

        if (
            status !== "work" &&
            status !== "stepRest" &&
            status !== "rest"
        ) {
            countdownRef.current = null;
            return;
        }

        if (remainingTime > 3) {
            countdownRef.current = null;
            return;
        }

        if (remainingTime >= 1) {
            if (countdownRef.current !== remainingTime) {
                countdownRef.current = remainingTime;
                playCountdownSound();
            }
        }
    }, [
        remainingTime,
        isRunning,
        status,
        menu,
    ]);

    /*
     * ステップ / セットの切り替え
     */
    const handleTimeUp = () => {
        if (!menu) {
            return;
        }

        /*
        * 多重実行防止
        */
        if (isTransitioningRef.current) {
            return;
        }

        isTransitioningRef.current = true;

        /*
        * =========================
        * ステップ後休憩終了
        * =========================
        */
        if (status === "stepRest") {
            const isLastStep =
                currentStepIndex >=
                menu.steps.length - 1;

            /*
            * まだ次のステップがある
            */
            if (!isLastStep) {
                const nextStepIndex =
                    currentStepIndex + 1;

                const nextStepTime =
                    getStepTime(nextStepIndex);

                setCurrentStepIndex(
                    nextStepIndex
                );

                setTotalTime(nextStepTime);
                setRemainingTime(nextStepTime);

                setStatus("work");

                isTransitioningRef.current = false;

                return;
            }

            /*
            * =========================
            * 最後のステップ後
            * =========================
            */

            const isLastSet =
                currentSet >= menu.sets;

            /*
            * 最後のセットなら完了
            */
            if (isLastSet) {
                playFinishedSound();

                setIsRunning(false);
                setStatus("finished");
                setRemainingTime(0);

                isTransitioningRef.current = false;

                return;
            }

            /*
            * =========================
            * 次セットの前に
            * セット間休憩
            * =========================
            */

            const restTime =
                getRestTime();

            if (restTime > 0) {
                playRestStartSound();

                setTotalTime(restTime);
                setRemainingTime(restTime);

                setStatus("rest");

                isTransitioningRef.current = false;

                return;
            }

            /*
            * セット間休憩が0秒なら
            * そのまま次セットへ
            */
            const nextSet =
                currentSet + 1;

            const nextStepTime =
                getStepTime(0);

            setCurrentSet(nextSet);
            setCurrentStepIndex(0);

            setTotalTime(nextStepTime);
            setRemainingTime(nextStepTime);

            setStatus("work");

            isTransitioningRef.current = false;

            return;
        }

        /*
        * =========================
        * セット間休憩終了
        * =========================
        */
        if (status === "rest") {
            const nextSet =
                currentSet + 1;

            const nextStepTime =
                getStepTime(0);

            setCurrentSet(nextSet);
            setCurrentStepIndex(0);

            setTotalTime(nextStepTime);
            setRemainingTime(nextStepTime);

            setStatus("work");

            isTransitioningRef.current = false;

            return;
        }

        /*
        * =========================
        * 現在のステップ終了
        * =========================
        */

        const stepRestTime =
            getStepRestTime(currentStepIndex);

        /*
        * ステップ後休憩がある
        */
        if (stepRestTime > 0) {
            playStepEndSound();

            setTotalTime(stepRestTime);
            setRemainingTime(stepRestTime);

            setStatus("stepRest");

            isTransitioningRef.current = false;

            return;
        }

        /*
        * =========================
        * ステップ後休憩が0秒
        * =========================
        */

        const isLastStep =
            currentStepIndex >=
            menu.steps.length - 1;

        /*
        * 次のステップがある
        */
        if (!isLastStep) {
            const nextStepIndex =
                currentStepIndex + 1;

            const nextStepTime =
                getStepTime(nextStepIndex);

            setCurrentStepIndex(
                nextStepIndex
            );

            setTotalTime(nextStepTime);
            setRemainingTime(nextStepTime);

            setStatus("work");

            isTransitioningRef.current = false;

            return;
        }

        /*
        * =========================
        * 最後のステップ終了
        * =========================
        */

        const isLastSet =
            currentSet >= menu.sets;

        /*
        * 最後のセットなら完了
        */
        if (isLastSet) {
            playFinishedSound();

            setIsRunning(false);
            setStatus("finished");
            setRemainingTime(0);

            isTransitioningRef.current = false;

            return;
        }

        /*
        * =========================
        * セット間休憩
        * =========================
        */

        const restTime =
            getRestTime();

        if (restTime > 0) {
            playRestStartSound();

            setTotalTime(restTime);
            setRemainingTime(restTime);

            setStatus("rest");

            isTransitioningRef.current = false;

            return;
        }

        /*
        * セット間休憩も0秒なら
        * 次セットへ
        */
        const nextSet =
            currentSet + 1;

        const nextStepTime =
            getStepTime(0);

        setCurrentSet(nextSet);
        setCurrentStepIndex(0);

        setTotalTime(nextStepTime);
        setRemainingTime(nextStepTime);

        setStatus("work");

        isTransitioningRef.current = false;
    };

    /*
     * タイマー開始
     */
    const start = () => {
        if (
            !menu ||
            menu.steps.length === 0
        ) {
            return;
        }

        /*
         * AudioContextはユーザー操作を
         * 起点にするとブラウザで再生しやすい
         */
        setStatus((currentStatus) => {
            if (currentStatus === "idle") {
                return "work";
            }

            return currentStatus;
        });

        setIsRunning(true);
    };

    /*
     * 一時停止
     */
    const pause = () => {
        setIsRunning(false);
    };

    /*
     * 現在のステップをリセット
     */
    const reset = () => {
        if (!menu) {
            return;
        }

        const stepTime =
            getStepTime(
                currentStepIndex
            );

        setIsRunning(false);
        setStatus("idle");

        setTotalTime(stepTime);
        setRemainingTime(stepTime);

        isTransitioningRef.current = false;
    };

    /*
     * 最初からやり直す
     */
    const restart = () => {
        if (!menu) {
            return;
        }

        const firstStepTime =
            getStepTime(0);

        setIsRunning(false);

        setCurrentSet(1);
        setCurrentStepIndex(0);

        setTotalTime(firstStepTime);
        setRemainingTime(firstStepTime);

        setStatus("idle");

        isTransitioningRef.current = false;
    };

    const percentage =
        totalTime > 0
            ? (remainingTime / totalTime) * 100
            : 0;

    return {
        currentSet,
        currentStepIndex,
        remainingTime,
        totalTime,
        percentage,
        isRunning,
        status,
        start,
        pause,
        reset,
        restart,
    };
}