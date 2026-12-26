
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { useLocation } from "react-router-dom";
import API_BASE_URL from "../api";

const PracticeTrackerContext = createContext(null);

export function usePracticeTracker() {
    const context = useContext(PracticeTrackerContext);

    if (!context) {
        throw new Error(
            "usePracticeTracker must be used inside PracticeTrackerProvider."
        );
    }

    return context;
}

export function PracticeTrackerProvider({ children }) {
    const location = useLocation();

    const [isCallActive, setIsCallActive] = useState(false);
    const [isScreenShareActive, setIsScreenShareActive] = useState(false);
    const [isPageVisible, setIsPageVisible] = useState(
        document.visibilityState === "visible"
    );

    // Detect when the EnglishMate tab becomes visible or hidden
    useEffect(() => {
        const handleVisibilityChange = () => {
            setIsPageVisible(
                document.visibilityState === "visible"
            );
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, []);

    // Determine whether the user is actively practicing
    const isPracticing =
        isPageVisible &&
        (
            location.pathname === "/chat" ||
            (location.pathname === "/call" && isCallActive) ||
            (
                location.pathname === "/screen-share" &&
                isScreenShareActive
            )
        );

    // Record practice time using a lock shared between browser tabs
    useEffect(() => {
        if (!isPracticing) return;

        if (!navigator.locks) {
            console.error(
                "Web Locks API is not supported by this browser."
            );
            return;
        }

        let cancelled = false;
        let releaseLock = null;
        let timer = null;
        let elapsedSeconds = 0;
        let lastTick = 0;

        const sendBatch = (durationSeconds, keepalive = false) => {
            if (durationSeconds < 1 || durationSeconds > 30) {
                return;
            }

            try {
                const storedUser = JSON.parse(
                    localStorage.getItem("englishmate_user") || "{}"
                );

                if (!storedUser.token) return;

                fetch(`${API_BASE_URL}/api/progress/practice-time`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${storedUser.token}`
                    },
                    body: JSON.stringify({
                        batchId: crypto.randomUUID(),
                        durationSeconds
                    }),
                    keepalive
                }).catch((error) => {
                    console.error(
                        "Practice time recording error:",
                        error
                    );
                });
            } catch (error) {
                console.error(
                    "Unable to record practice time:",
                    error
                );
            }
        };

        const lockTask = navigator.locks.request(
            "englishmate-practice-time",
            {
                mode: "exclusive"
            },
            async (lock) => {
                if (!lock || cancelled) return;

                lastTick = performance.now();

                timer = setInterval(() => {
                    const now = performance.now();

                    elapsedSeconds +=
                        (now - lastTick) / 1000;

                    lastTick = now;

                    while (elapsedSeconds >= 15) {
                        elapsedSeconds -= 15;
                        sendBatch(15);
                    }
                }, 1000);

                await new Promise((resolve) => {
                    releaseLock = resolve;
                });

                clearInterval(timer);

                // Include the remaining time before releasing the lock
                elapsedSeconds +=
                    (performance.now() - lastTick) / 1000;

                const remainingDuration = Math.floor(
                    elapsedSeconds
                );

                if (remainingDuration >= 1) {
                    sendBatch(remainingDuration, true);
                }
            }
        );

        lockTask.catch((error) => {
            console.error(
                "Practice tracker lock error:",
                error
            );
        });

        return () => {
            cancelled = true;

            if (releaseLock) {
                releaseLock();
            }

            if (timer) {
                clearInterval(timer);
            }
        };
    }, [isPracticing]);

    return (
        <PracticeTrackerContext.Provider
            value={{
                setCallActive: setIsCallActive,
                setScreenShareActive: setIsScreenShareActive
            }}
        >
            {children}
        </PracticeTrackerContext.Provider>
    );
}
