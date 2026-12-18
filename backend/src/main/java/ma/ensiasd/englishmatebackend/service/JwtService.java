
package ma.ensiasd.englishmatebackend.service;

import io.github.cdimascio.dotenv.Dotenv;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import jakarta.enterprise.context.ApplicationScoped;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;

@ApplicationScoped
public class JwtService {

    private final SecretKey secretKey;

    public JwtService() {

        String envDirectory = System.getProperty(
                "englishmate.env.dir",
                System.getProperty("user.dir")
        );

        Dotenv dotenv = Dotenv.configure()
                .directory(envDirectory)
                .ignoreIfMissing()
                .load();

        String secret = System.getenv("JWT_SECRET");

        if (secret == null || secret.isBlank()) {
            secret = dotenv.get("JWT_SECRET");
        }

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET is missing."
            );
        }

        this.secretKey = Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(secret)
        );
    }

    // Generate a JWT for an authenticated user
    public String generateToken(Long userId) {

        Instant now = Instant.now();
        Instant expiration = now.plusSeconds(3600);

        return Jwts.builder()
                .subject(userId.toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiration))
                .signWith(secretKey, Jwts.SIG.HS256)
                .compact();
    }

    // Verify the JWT and retrieve the user's ID
    public Long validateTokenAndGetUserId(String token) {

        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return Long.parseLong(claims.getSubject());
    }
}
