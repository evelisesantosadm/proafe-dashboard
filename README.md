# Cuidar de mim

Aplicativo web de saúde e bem-estar feito em HTML, CSS e JavaScript puro, pensado para uso no celular.

## O que ele faz

- **Registrar** sono (horário de dormir e acordar, qualidade), água (ml), humor (5 níveis e observação), alimentação (refeição, descrição e avaliação) e sintomas (lista pronta ou personalizada, com intensidade).
- **Início**: resumo do dia, minha semana, tema do ano, próxima consulta, peso atual e exames que pedem atenção.
- **Semana**: médias, metas atingidas, gráficos de sono e água, humor por dia, sintomas mais frequentes e alimentação.
- **Consultas e exames**: data, profissional, situação, observações e link para a pasta ou o Google Drive.
- **Corpo**: registro e gráfico de peso, com meta opcional.
- **Ajustes**: metas, tema do ano, backup (baixar, copiar, importar) e exclusão de dados.

## Como usar

Abra o arquivo `index.html` no navegador. Não há instalação nem servidor.

## Onde ficam os dados

Tudo fica salvo no `localStorage` do navegador, na chave `cuidar.v1`. Os dados não saem do aparelho. Se o navegador for limpo ou se você trocar de aparelho, eles se perdem: faça backups em **Ajustes**.

Links de pastas do computador ficam guardados, mas o navegador não permite abri-los com um clique. Links do Google Drive abrem normalmente.

## Arquivos

- `index.html`: estrutura e navegação
- `styles.css`: visual
- `app.js`: dados e telas
