CREATE TABLE IF NOT EXISTS nutricionista (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(50),
    senha VARCHAR(255),
    email VARCHAR(100),
    crn VARCHAR(20)
);