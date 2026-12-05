FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

# Cache Gradle wrapper and dependencies first
COPY gradlew settings.gradle* build.gradle* ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon > /dev/null 2>&1 || true

# Copy source and build a predictable JAR name
COPY src ./src
RUN ./gradlew bootJar --no-daemon -x test -ParchiveFileName=app.jar || ./gradlew bootJar --no-daemon -x test

FROM eclipse-temurin:21-jre
WORKDIR /app

# Pick whichever fat JAR was generated (excludes *-plain.jar)
COPY --from=build /app/build/libs/*.jar /tmp/
RUN set -e && \
    for f in /tmp/*.jar; do \
      case "$f" in *-plain.jar) ;; *) mv "$f" /app/app.jar; break ;; esac; \
    done && \
    rm -f /tmp/*.jar && \
    test -f /app/app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
