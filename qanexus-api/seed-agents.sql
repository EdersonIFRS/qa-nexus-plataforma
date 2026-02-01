INSERT INTO agents (id, "teamId", type, name, description, status, config, "totalExecutions", "successRate", "createdAt", "updatedAt")
VALUES 
('agent-code-review-ederson', 'cml3vrsay0001tz3ikl8gu2sj', 'CODE_REVIEW', 'CodeReview Pro', 'Análise estática e code review automatizado', 'ACTIVE', '{"rules": ["best-practices", "security"], "language": "typescript"}', 0, 100, NOW(), NOW()),
('agent-security-ederson', 'cml3vrsay0001tz3ikl8gu2sj', 'SECURITY_SCAN', 'SecurityGuard AI', 'Scan de vulnerabilidades e compliance', 'ACTIVE', '{"scanTypes": ["dependencies", "code", "secrets"]}', 0, 100, NOW(), NOW());
