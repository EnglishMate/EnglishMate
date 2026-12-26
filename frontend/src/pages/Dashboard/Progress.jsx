
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../api";
import {
    Lock,
    Unlock,
    Clock,
    TrendingUp,
    X,
    ClipboardCheck,
    Target,
    ChevronLeft,
    ChevronRight,
    CalendarDays
} from "lucide-react";

import "./Progress.css";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

const LEVEL_INFO = {
    A1: {
        name: "Beginner",
        description: "Understand and use basic everyday expressions."
    },
    A2: {
        name: "Elementary",
        description: "Communicate in simple and familiar situations."
    },
    B1: {
        name: "Intermediate",
        description: "Handle everyday conversations independently."
    },
    B2: {
        name: "Upper Intermediate",
        description: "Communicate confidently in different situations."
    },
    C1: {
        name: "Advanced",
        description: "Express yourself fluently and effectively."
    },
    C2: {
        name: "Proficient",
        description: "Understand and express complex ideas with precision."
    }
};

function formatTime(seconds = 0) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}min`;
    }

    return `${minutes} min`;
}

function Progress() {
    const navigate = useNavigate();

    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedLockedLevel, setSelectedLockedLevel] = useState(null);

    // Calendar state
    const [calendarDate, setCalendarDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => new Date());

    // Practice history state
    const [practiceHistory, setPracticeHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    const calendarYear = calendarDate.getFullYear();
    const calendarMonth = calendarDate.getMonth();

    const monthName = calendarDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    const firstDayOfMonth = new Date(
        calendarYear,
        calendarMonth,
        1
    ).getDay();

    const daysInMonth = new Date(
        calendarYear,
        calendarMonth + 1,
        0
    ).getDate();

    const calendarDays = [
        ...Array(firstDayOfMonth).fill(null),
        ...Array.from(
            { length: daysInMonth },
            (_, index) => index + 1
        )
    ];

    const changeMonth = (direction) => {
        setCalendarDate(
            new Date(calendarYear, calendarMonth + direction, 1)
        );
        setSelectedDate(null);
    };

    const selectDay = (day) => {
        if (!day) return;

        setSelectedDate(
            new Date(calendarYear, calendarMonth, day)
        );
    };

    const selectedDateLabel = selectedDate
        ? selectedDate.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        })
        : "Select a day to see your activity";

    // Format the selected date as YYYY-MM-DD
    const selectedDateKey = selectedDate
        ? `${selectedDate.getFullYear()}-${String(
            selectedDate.getMonth() + 1
        ).padStart(2, "0")}-${String(
            selectedDate.getDate()
        ).padStart(2, "0")}`
        : null;

    // Find the selected day's practice activity
    const selectedDayActivity = practiceHistory.find(
        (activity) => activity.date === selectedDateKey
    );

    // Fetch practice history whenever the displayed month changes
    useEffect(() => {
        const fetchPracticeHistory = async () => {
            try {
                setHistoryLoading(true);
                setHistoryError("");

                const storedUser = localStorage.getItem("englishmate_user");

                if (!storedUser) {
                    throw new Error("User information not found.");
                }

                const user = JSON.parse(storedUser);

                if (!user.token) {
                    throw new Error("Authentication token not found.");
                }

                const response = await fetch(
                    `${API_BASE_URL}/api/progress/history?year=${calendarYear}&month=${calendarMonth + 1}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${user.token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Unable to retrieve practice history."
                    );
                }

                if (!Array.isArray(data)) {
                    throw new Error("Invalid practice history response.");
                }

                setPracticeHistory(data);

            } catch (err) {
                console.error("Practice history loading error:", err);
                setHistoryError(err.message || "Unable to load activity.");
                setPracticeHistory([]);
            } finally {
                setHistoryLoading(false);
            }
        };

        fetchPracticeHistory();
    }, [calendarYear, calendarMonth]);

    // Fetch general progress information
    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const storedUser = localStorage.getItem("englishmate_user");

                if (!storedUser) {
                    throw new Error("User information not found.");
                }

                const user = JSON.parse(storedUser);

                if (!user.token) {
                    throw new Error("Authentication token not found.");
                }

                const response = await fetch(
                    `${API_BASE_URL}/api/progress/me`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${user.token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to retrieve progress."
                    );
                }

                setProgress(data);

            } catch (err) {
                console.error("Progress loading error:", err);
                setError(err.message || "Something went wrong.");
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    if (loading) {
        return (
            <div className="progress-page">
                <p className="progress-loading">
                    Loading your progress...
                </p>
            </div>
        );
    }

    if (error || !progress) {
        return (
            <div className="progress-page">
                <p className="progress-error">
                    {error || "Progress information unavailable."}
                </p>
            </div>
        );
    }

    const unlockedLevels = progress.unlockedLevels || [];

    const currentLevel = progress.currentLevel;
    const currentLevelIndex = LEVELS.indexOf(currentLevel);

    const nextLevel =
        currentLevelIndex >= 0 && currentLevelIndex < LEVELS.length - 1
            ? LEVELS[currentLevelIndex + 1]
            : null;

    const currentInfo = LEVEL_INFO[currentLevel];

    return (
        <div className="progress-page">

            <header className="progress-header">
                <div>
                    <span className="progress-label">YOUR LEARNING JOURNEY</span>
                    <h1>My Progress</h1>
                    <p>
                        Track your English learning journey and celebrate
                        every level you achieve.
                    </p>
                </div>

                <div className="progress-header-actions">

                    <div className="current-level-card">
                        <span>YOUR CURRENT LEVEL</span>
                        <strong>{currentLevel || "--"}</strong>
                        <p>{currentInfo?.name || "Level not available"}</p>
                        {currentInfo && (
                            <small>{currentInfo.description}</small>
                        )}
                    </div>

                    <button
                        className="take-test-button"
                        onClick={() => navigate("/placement-test")}
                    >
                        <ClipboardCheck size={19} />
                        <span>Take Your Test</span>
                    </button>

                </div>
            </header>

            <section className="level-section">

                <div className="progress-section-heading">
                    <div>
                        <h2>English Level Path</h2>
                        <p>
                            Complete each level test to unlock your next challenge.
                        </p>
                    </div>
                </div>

                {nextLevel ? (
                    <div className="next-goal-card">
                        <div className="next-goal-icon">
                            <Target size={24} />
                        </div>

                        <div className="next-goal-content">
                            <span>NEXT GOAL</span>
                            <h3>
                                {nextLevel} - {LEVEL_INFO[nextLevel].name}
                            </h3>
                            <p>
                                {LEVEL_INFO[nextLevel].description}
                            </p>
                            <small>
                                Pass the {nextLevel} test to advance to your next level.
                            </small>
                        </div>
                    </div>
                ) : (
                    <div className="next-goal-card">
                        <div className="next-goal-icon">
                            <Target size={24} />
                        </div>
                        <div className="next-goal-content">
                            <span>YOUR ACHIEVEMENT</span>
                            <h3>You've reached C2!</h3>
                            <p>
                                You have reached the highest CEFR English level.
                            </p>
                        </div>
                    </div>
                )}

                <div className="level-path">
                    {LEVELS.map((level, index) => {
                        const isUnlocked = unlockedLevels.includes(level);
                        const isCurrent = currentLevel === level;
                        const info = LEVEL_INFO[level];

                        return (
                            <div className="level-item" key={level}>

                                {index > 0 && (
                                    <div
                                        className={`level-connector ${
                                            isUnlocked ? "connector-unlocked" : ""
                                        }`}
                                    />
                                )}

                                <button
                                    type="button"
                                    className={`level-node ${
                                        isUnlocked ? "level-unlocked" : "level-locked"
                                    } ${isCurrent ? "level-current" : ""}`}
                                    onClick={() => {
                                        if (!isUnlocked) {
                                            setSelectedLockedLevel(level);
                                        } else {
                                            setSelectedLockedLevel(null);
                                        }
                                    }}
                                    aria-label={
                                        isUnlocked
                                            ? `${level} ${info.name}, unlocked`
                                            : `${level} locked. Click for more information.`
                                    }
                                >
                                    {isUnlocked ? (
                                        <Unlock size={19} />
                                    ) : (
                                        <Lock size={19} />
                                    )}

                                    <strong>{level}</strong>

                                    {isCurrent && (
                                        <span className="current-level-badge">
                                            CURRENT
                                        </span>
                                    )}
                                </button>

                                <div className="level-details">
                                    <strong>{info.name}</strong>

                                    <span className="level-status">
                                        {isCurrent
                                            ? "Current level"
                                            : isUnlocked
                                                ? "Unlocked"
                                                : "Locked"}
                                    </span>

                                    <p>{info.description}</p>
                                </div>

                            </div>
                        );
                    })}
                </div>

                {selectedLockedLevel && (
                    <div className="locked-level-message">
                        <div>
                            <strong>
                                {selectedLockedLevel} level is locked
                            </strong>
                            <p>
                                You have to take and pass the {selectedLockedLevel} test
                                first to unlock this level.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedLockedLevel(null)}
                            aria-label="Close message"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

            </section>

            <section className="time-section">

                <div className="progress-section-heading">
                    <div>
                        <h2>Practice Time</h2>
                        <p>Follow the time you spend improving your English.</p>
                    </div>
                </div>

                <div className="time-cards">

                    <article className="time-card">
                        <div className="time-icon">
                            <Clock size={23} />
                        </div>

                        <div>
                            <span>Today's Time</span>
                            <strong>{formatTime(progress.todaySeconds)}</strong>
                            <p>Your practice time today</p>
                        </div>
                    </article>

                    <article className="time-card">
                        <div className="time-icon">
                            <TrendingUp size={23} />
                        </div>

                        <div>
                            <span>Total Time</span>
                            <strong>{formatTime(progress.totalSeconds)}</strong>
                            <p>Your total practice time</p>
                        </div>
                    </article>
                </div>

                {/* Monthly Activity Calendar */}

                <div className="activity-calendar">

                    <div className="calendar-header">
                        <div>
                            <CalendarDays size={20} />
                            <h3>Activity Calendar</h3>
                        </div>

                        <div className="calendar-navigation">
                            <button
                                type="button"
                                onClick={() => changeMonth(-1)}
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={19} />
                            </button>

                            <strong>{monthName}</strong>

                            <button
                                type="button"
                                onClick={() => changeMonth(1)}
                                aria-label="Next month"
                            >
                                <ChevronRight size={19} />
                            </button>
                        </div>
                    </div>

                    <div className="calendar-grid">

                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                            (day) => (
                                <div className="calendar-weekday" key={day}>
                                    {day}
                                </div>
                            )
                        )}

                        {calendarDays.map((day, index) => {
                            const dateKey = day !== null
                                ? `${calendarYear}-${String(
                                    calendarMonth + 1
                                ).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                                : null;

                            const hasActivity = dateKey !== null &&
                                practiceHistory.some(
                                    (activity) =>
                                        activity.date === dateKey &&
                                        Number(activity.durationSeconds) > 0
                                );

                            const isSelected =
                                day !== null &&
                                selectedDate?.getDate() === day &&
                                selectedDate?.getMonth() === calendarMonth &&
                                selectedDate?.getFullYear() === calendarYear;

                            const today = new Date();

                            const isToday =
                                day !== null &&
                                today.getDate() === day &&
                                today.getMonth() === calendarMonth &&
                                today.getFullYear() === calendarYear;

                            return (
                                <button
                                    key={`${calendarYear}-${calendarMonth}-${index}`}
                                    type="button"
                                    className={`calendar-day ${
                                        day === null ? "empty-day" : ""
                                    } ${isSelected ? "selected-day" : ""} ${
                                        isToday ? "today-day" : ""
                                    } ${hasActivity ? "has-activity" : ""}`}
                                    disabled={day === null}
                                    onClick={() => selectDay(day)}
                                >
                                    {day}
                                </button>
                            );
                        })}

                    </div>

                    <div className="selected-day-details">
                        <strong>{selectedDateLabel}</strong>

                        {historyLoading ? (
                            <p>Loading activity...</p>
                        ) : historyError ? (
                            <p className="progress-error">
                                {historyError}
                            </p>
                        ) : selectedDate === null ? (
                            <p>Select a day to see your activity.</p>
                        ) : selectedDayActivity ? (
                            <p>
                                <Clock size={16} />
                                Practice time:{" "}
                                <strong>
                                    {formatTime(
                                        Number(selectedDayActivity.durationSeconds) || 0
                                    )}
                                </strong>
                            </p>
                        ) : (
                            <p>No practice activity recorded on this day.</p>
                        )}

                    </div>

                </div>

            </section>

        </div>
    );
}

export default Progress;
