-- One-time MySQL setup for CAWise (run as root). Replace CHANGE_ME with the password in backend/.env.
CREATE DATABASE IF NOT EXISTS cawise CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS cawise_test CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER IF NOT EXISTS 'cawise'@'localhost' IDENTIFIED BY 'CHANGE_ME';
GRANT ALL PRIVILEGES ON cawise.* TO 'cawise'@'localhost';
GRANT ALL PRIVILEGES ON cawise_test.* TO 'cawise'@'localhost';
FLUSH PRIVILEGES;
