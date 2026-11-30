INSERT INTO profile (id, company_name, slogan, description, about)
VALUES (
    1,
    'BRAGANÇA TECH',
    'Software Engineering & Digital Solutions',
    'Desenvolvimento de software, engenharia de sistemas e transformação digital.',
    'A BRAGANÇA TECH oferece soluções tecnológicas inteligentes, sistemas personalizados e arquitetura de software preparada para evolução.'
);

INSERT INTO services (name, description, icon, display_order, active) VALUES
('Desenvolvimento de Software', 'Aplicações web e sistemas sob medida.', 'code', 1, TRUE),
('Desenvolvimento de APIs', 'APIs REST seguras e documentadas.', 'api', 2, TRUE),
('Arquitetura de Sistemas', 'Estruturação técnica para soluções robustas.', 'architecture', 3, TRUE),
('Integração de Sistemas', 'Integração entre plataformas e serviços.', 'integration', 4, TRUE),
('Consultoria Tecnológica', 'Direcionamento técnico e estratégico.', 'consulting', 5, TRUE),
('Modernização de Aplicações', 'Evolução de sistemas legados.', 'modernization', 6, TRUE);

INSERT INTO technologies (name, category, icon, display_order, active) VALUES
('Java', 'Backend', 'java', 1, TRUE),
('Spring Boot', 'Backend', 'spring', 2, TRUE),
('Node.js', 'Backend', 'nodejs', 3, TRUE),
('React', 'Frontend', 'react', 1, TRUE),
('TypeScript', 'Frontend', 'typescript', 2, TRUE),
('PostgreSQL', 'Banco de dados', 'postgresql', 1, TRUE),
('Docker', 'Infraestrutura', 'docker', 1, TRUE),
('Linux', 'Infraestrutura', 'linux', 2, TRUE),
('Git', 'Infraestrutura', 'git', 3, TRUE);
