package ma.ensiasd.englishmatebackend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
        name = "daily_practice_times",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"user_id", "practice_date"}
                )
        }
)
public class DailyPracticeTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "practice_date", nullable = false)
    private LocalDate practiceDate;

    @Column(name = "duration_seconds", nullable = false)
    private Long durationSeconds = 0L;

    public DailyPracticeTime() {
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDate getPracticeDate() {
        return practiceDate;
    }

    public void setPracticeDate(LocalDate practiceDate) {
        this.practiceDate = practiceDate;
    }

    public Long getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Long durationSeconds) {
        this.durationSeconds = durationSeconds;
    }
}