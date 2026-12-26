
# ==========================================
# ETAPE 1 : Compiler le backend avec Maven
# ==========================================
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests

# ==========================================
# ETAPE 2 : Préparer WildFly
# ==========================================
FROM quay.io/wildfly/wildfly:41.0.1.Final-jdk21
ENV JAVA_OPTS="-Xms32m -Xmx192m -XX:MaxMetaspaceSize=192m -XX:ReservedCodeCacheSize=24m -XX:MaxDirectMemorySize=32m"

# Installer le pilote PostgreSQL
RUN mkdir -p /opt/jboss/wildfly/modules/system/layers/base/org/postgresql/main

COPY --from=build /root/.m2/repository/org/postgresql/postgresql/42.7.7/postgresql-42.7.7.jar /opt/jboss/wildfly/modules/system/layers/base/org/postgresql/main/postgresql.jar

COPY docker/postgresql/module.xml /opt/jboss/wildfly/modules/system/layers/base/org/postgresql/main/module.xml

# Copier le script CLI
COPY docker/configure-datasource.cli /opt/jboss/wildfly/configure-datasource.cli

# Garder le WAR hors du dossier deployments
COPY --from=build /app/target/englishmate-backend-1.0-SNAPSHOT.war /opt/jboss/wildfly/englishmate.war

EXPOSE 8080

# Démarrer WildFly, configurer PostgreSQL, puis déployer EnglishMate
CMD ["/bin/sh", "-c", "set -e; /opt/jboss/wildfly/bin/standalone.sh -b 0.0.0.0 -Djboss.http.port=${PORT:-8080} & WILDFLY_PID=$!; until /opt/jboss/wildfly/bin/jboss-cli.sh --connect --command=':read-attribute(name=server-state)' >/dev/null 2>&1; do sleep 2; done; /opt/jboss/wildfly/bin/jboss-cli.sh --connect --file=/opt/jboss/wildfly/configure-datasource.cli; cp /opt/jboss/wildfly/englishmate.war /opt/jboss/wildfly/standalone/deployments/englishmate.war; wait $WILDFLY_PID"]
