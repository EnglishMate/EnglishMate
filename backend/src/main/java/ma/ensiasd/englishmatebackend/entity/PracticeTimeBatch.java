
package ma.ensiasd.englishmatebackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "practice_time_batches")
public class PracticeTimeBatch {

    @Id
    @Column(name = "batch_id", nullable = false, length = 36)
    private String batchId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "received_at", nullable = false)
    private LocalDateTime receivedAt;

    public PracticeTimeBatch() {
    }

    @PrePersist
    public void beforeSave() {
        if (receivedAt == null) {
            receivedAt = LocalDateTime.now();
        }
    }

    public String getBatchId() {
        return batchId;
    }

    public void setBatchId(String batchId) {
        this.batchId = batchId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDateTime getReceivedAt() {
        return receivedAt;
    }

    public void setReceivedAt(LocalDateTime receivedAt) {
        this.receivedAt = receivedAt;
    }
}
