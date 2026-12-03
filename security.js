(function registerCryogenicSecuritySystem(global) {
  "use strict";

  const enemyTypes = {
    "patrol-robot": {
      width: 36,
      height: 42,
      body: "#9db4be",
      trim: "#314e5b",
      light: "#ffbd69",
    },
    "security-drone": {
      width: 34,
      height: 26,
      body: "#91aeb8",
      trim: "#28424e",
      light: "#67e7f2",
    },
    "frozen-guard": {
      width: 48,
      height: 54,
      body: "#c0d0d5",
      trim: "#496572",
      light: "#98efff",
    },
  };

  function angleDifference(first, second) {
    return Math.atan2(Math.sin(first - second), Math.cos(first - second));
  }

  function isInsideCone(origin, angle, halfArc, range, target) {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance > range || distance < 0.001) return false;
    return Math.abs(angleDifference(Math.atan2(dy, dx), angle)) <= halfArc;
  }

  function rectanglesOverlap(first, second) {
    return first.x < second.x + second.width
      && first.x + first.width > second.x
      && first.y < second.y + second.height
      && first.y + first.height > second.y;
  }

  class CryogenicSecuritySystem {
    constructor() {
      this.reset(null);
    }

    reset(config) {
      this.elapsed = 0;
      this.collisionCooldown = 0;
      this.detected = false;
      this.enemies = (config && Array.isArray(config.enemies) ? config.enemies : [])
        .map((definition) => {
          if (!enemyTypes[definition.type]
            || !Array.isArray(definition.patrol)
            || definition.patrol.length !== 2
            || !Number.isFinite(definition.patrol[0])
            || !Number.isFinite(definition.patrol[1])
            || definition.patrol[0] < 0
            || definition.patrol[1] > 1
            || definition.patrol[0] >= definition.patrol[1]
            || !Number.isFinite(definition.speed)
            || definition.speed <= 0
            || !Number.isFinite(definition.visionRange)
            || definition.visionRange <= 0
            || !Number.isFinite(definition.visionArc)
            || definition.visionArc <= 0
            || definition.visionArc > Math.PI
            || (definition.type === "security-drone"
              && (!Number.isFinite(definition.altitude)
                || definition.altitude < 0
                || definition.altitude > 1))) {
            throw new Error(`Invalid security enemy configuration: ${definition.id || "unknown"}`);
          }
          return {
            ...definition,
            progress: 0,
            direction: 1,
            alerted: false,
          };
        });
      this.sensors = (config && Array.isArray(config.sensors) ? config.sensors : [])
        .map((definition) => {
          if (!Number.isFinite(definition.x) || definition.x < 0 || definition.x > 1
            || !Number.isFinite(definition.y) || definition.y < 0 || definition.y > 1
            || (definition.facing !== 1 && definition.facing !== -1)
            || !Number.isFinite(definition.range) || definition.range <= 0
            || !Number.isFinite(definition.arc) || definition.arc <= 0
            || definition.arc > Math.PI
            || (definition.sweep !== undefined
              && (!Number.isFinite(definition.sweep) || definition.sweep < 0))) {
            throw new Error(`Invalid detection sensor configuration: ${definition.id || "unknown"}`);
          }
          return {
            ...definition,
            angle: definition.facing < 0 ? Math.PI : 0,
            alerted: false,
          };
        });
    }

    update(delta, player, viewportWidth, viewportHeight, worldWidth) {
      const step = Math.max(0, Math.min(delta, 0.04));
      this.elapsed += step;
      this.collisionCooldown = Math.max(0, this.collisionCooldown - step);
      const safeWorldWidth = Math.max(1, worldWidth);
      const floorY = viewportHeight - 28;
      const target = {
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
      };

      for (const enemy of this.enemies) {
        const dimensions = enemyTypes[enemy.type];
        const patrolStart = safeWorldWidth * enemy.patrol[0];
        const patrolSpan = safeWorldWidth * (enemy.patrol[1] - enemy.patrol[0]);
        const travel = enemy.speed * viewportWidth * step / patrolSpan;
        enemy.progress += enemy.direction * travel;
        while (enemy.progress < 0 || enemy.progress > 1) {
          if (enemy.progress > 1) {
            enemy.progress = 2 - enemy.progress;
            enemy.direction = -1;
          } else {
            enemy.progress = -enemy.progress;
            enemy.direction = 1;
          }
        }
        enemy.centerX = patrolStart + patrolSpan * enemy.progress;
        enemy.width = dimensions.width;
        enemy.height = dimensions.height;
        enemy.y = enemy.type === "security-drone"
          ? viewportHeight * enemy.altitude
            + Math.sin(this.elapsed * 2.6 + (enemy.phase || 0)) * viewportHeight * 0.018
            - dimensions.height / 2
          : floorY - dimensions.height;
        enemy.angle = enemy.direction < 0 ? Math.PI : 0;
        enemy.alerted = isInsideCone(
          { x: enemy.centerX, y: enemy.y + dimensions.height * 0.42 },
          enemy.angle,
          enemy.visionArc,
          enemy.visionRange * viewportWidth,
          target
        );
      }

      for (const sensor of this.sensors) {
        sensor.centerX = safeWorldWidth * sensor.x;
        sensor.centerY = viewportHeight * sensor.y;
        sensor.angle = (sensor.facing < 0 ? Math.PI : 0)
          + Math.sin(this.elapsed * 1.2 + (sensor.phase || 0)) * (sensor.sweep || 0.38);
        sensor.alerted = isInsideCone(
          { x: sensor.centerX, y: sensor.centerY },
          sensor.angle,
          sensor.arc,
          sensor.range * viewportWidth,
          target
        );
      }

      const detected = this.enemies.some((enemy) => enemy.alerted)
        || this.sensors.some((sensor) => sensor.alerted);
      const detectedNow = detected && !this.detected;
      const clearedNow = !detected && this.detected;
      this.detected = detected;

      let collision = null;
      if (this.collisionCooldown === 0) {
        const playerBounds = {
          x: player.x,
          y: player.y,
          width: player.width,
          height: player.height,
        };
        const overlappingEnemy = this.enemies
          .filter((enemy) => rectanglesOverlap(playerBounds, {
            x: enemy.centerX - enemy.width / 2,
            y: enemy.y,
            width: enemy.width,
            height: enemy.height,
          }))
          .sort((first, second) => Math.abs(first.centerX - target.x) - Math.abs(second.centerX - target.x))[0];
        if (overlappingEnemy) {
          collision = {
            enemyId: overlappingEnemy.id,
            enemyType: overlappingEnemy.type,
            direction: target.x < overlappingEnemy.centerX ? -1 : 1,
          };
          this.collisionCooldown = 1.1;
        }
      }

      return { detected, detectedNow, clearedNow, collision };
    }

    draw(ctx, viewportWidth, viewportHeight, worldWidth, timestamp) {
      const safeWorldWidth = Math.max(1, worldWidth);
      for (const sensor of this.sensors) {
        const x = sensor.centerX || safeWorldWidth * sensor.x;
        const y = sensor.centerY || viewportHeight * sensor.y;
        const range = sensor.range * viewportWidth;
        const pulse = 0.5 + Math.sin(timestamp * 0.006 + (sensor.phase || 0)) * 0.18;
        const warningColor = sensor.alerted ? "#ff7070" : "#ffbd69";

        ctx.save();
        ctx.globalAlpha = sensor.alerted ? 0.15 + pulse * 0.08 : 0.07 + pulse * 0.035;
        ctx.fillStyle = warningColor;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let step = 0; step <= 10; step += 1) {
          const angle = sensor.angle - sensor.arc + (sensor.arc * 2 * step) / 10;
          ctx.lineTo(x + Math.cos(angle) * range, y + Math.sin(angle) * range);
        }
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 0.82;
        ctx.fillStyle = "#152e3b";
        ctx.fillRect(x - 7, y - 15, 14, 23);
        ctx.strokeStyle = warningColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 7, y - 15, 14, 23);
        ctx.fillStyle = warningColor;
        ctx.shadowColor = warningColor;
        ctx.shadowBlur = sensor.alerted ? 12 : 5;
        ctx.fillRect(x - 3, y - 9, 6, 3);
        ctx.shadowBlur = 0;
        if (sensor.alerted) this.drawWarning(ctx, x, y - 24, timestamp);
        ctx.restore();
      }

      for (const enemy of this.enemies) {
        const style = enemyTypes[enemy.type];
        const centerY = enemy.y + enemy.height / 2;
        const stride = Math.sin(timestamp * (enemy.type === "frozen-guard" ? 0.006 : 0.012)
          + (enemy.phase || 0)) * 2;
        const eyeColor = enemy.alerted ? "#ff7070" : style.light;

        ctx.save();
        ctx.translate(enemy.centerX, centerY);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#020a0f";
        ctx.beginPath();
        ctx.ellipse(0, enemy.height * 0.43, enemy.width * 0.52, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowColor = enemy.alerted ? "#ff555f" : style.light;
        ctx.shadowBlur = enemy.alerted ? 12 : 6;

        if (enemy.type === "security-drone") {
          ctx.fillStyle = style.trim;
          ctx.beginPath();
          ctx.ellipse(0, 1, enemy.width * 0.5, enemy.height * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = style.body;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 1, enemy.width * 0.5, enemy.height * 0.38, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = style.body;
          ctx.fillRect(-enemy.width * 0.62, -3, 5, 2);
          ctx.fillRect(enemy.width * 0.48, -3, 5, 2);
          ctx.fillStyle = eyeColor;
          ctx.fillRect(enemy.direction > 0 ? 3 : -8, -2, 5, 3);
          ctx.fillStyle = "#e9fbff";
          ctx.fillRect(enemy.direction > 0 ? 5 : -8, -2, 2, 2);
        } else if (enemy.type === "frozen-guard") {
          ctx.fillStyle = style.trim;
          ctx.fillRect(-enemy.width * 0.42, -enemy.height * 0.18, enemy.width * 0.84, enemy.height * 0.52);
          ctx.fillStyle = style.body;
          ctx.fillRect(-enemy.width * 0.5, -enemy.height * 0.28, enemy.width, enemy.height * 0.24);
          ctx.fillRect(-enemy.width * 0.28, -enemy.height * 0.48, enemy.width * 0.56, enemy.height * 0.28);
          ctx.fillStyle = eyeColor;
          ctx.fillRect(-enemy.width * 0.1, -enemy.height * 0.39, enemy.width * 0.2, 4);
          ctx.fillStyle = style.light;
          ctx.fillRect(-enemy.width * 0.17, enemy.height * 0.03, enemy.width * 0.34, 3);
          ctx.fillStyle = style.trim;
          ctx.fillRect(-enemy.width * 0.38 + stride, enemy.height * 0.31, enemy.width * 0.28, enemy.height * 0.2);
          ctx.fillRect(enemy.width * 0.1 - stride, enemy.height * 0.31, enemy.width * 0.28, enemy.height * 0.2);
        } else {
          ctx.fillStyle = style.trim;
          ctx.fillRect(-enemy.width * 0.37, -enemy.height * 0.24, enemy.width * 0.74, enemy.height * 0.5);
          ctx.fillStyle = style.body;
          ctx.fillRect(-enemy.width * 0.29, -enemy.height * 0.48, enemy.width * 0.58, enemy.height * 0.3);
          ctx.fillStyle = eyeColor;
          ctx.fillRect(enemy.direction > 0 ? 1 : -7, -enemy.height * 0.37, 6, 3);
          ctx.fillStyle = style.trim;
          ctx.fillRect(-enemy.width * 0.42, enemy.height * 0.23 + stride, enemy.width * 0.34, enemy.height * 0.18);
          ctx.fillRect(enemy.width * 0.08, enemy.height * 0.23 - stride, enemy.width * 0.34, enemy.height * 0.18);
          ctx.fillStyle = style.light;
          ctx.fillRect(-enemy.width * 0.49, enemy.height * 0.34, enemy.width * 0.98, 3);
        }

        ctx.shadowBlur = 0;
        if (enemy.alerted) this.drawWarning(ctx, 0, -enemy.height * 0.66, timestamp);
        ctx.restore();
      }
    }

    drawWarning(ctx, x, y, timestamp) {
      const pulse = 0.86 + Math.sin(timestamp * 0.015) * 0.14;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#ffcc7a";
      ctx.shadowColor = "#ff6d6d";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#401d22";
      ctx.font = "700 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", x, y + 0.5);
      ctx.restore();
    }
  }

  global.CryogenicSecuritySystem = CryogenicSecuritySystem;
})(window);
