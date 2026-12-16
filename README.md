# Studio Capas & Etiquetas

App **web** simples e didático para criar capas e etiquetas de documentos (pastas, envelopes, prontuários), pensado para uso no PC — inclusive por quem prefere fluxo passo a passo.

Não faz parte do Prótea. É um site estático (HTML/CSS/JS): abre no navegador e imprime.

## O que faz

- **Fichas de paciente** (Clínico e Ortodontia) no visual Dr. Allan Roter
- **Agendas diárias** (CLÍNICO, ORTO, CIRURGIA) — manhã ou tarde, grade para preencher
- **Capas** com nome editável, dentista responsável e ano (creme/dourado)
- Etiquetas de envelope, formatação automática (nome, telefone, CPF)
- Impressão direta pelo navegador (`Ctrl+P` / botão Imprimir)

## Como usar

### Opção rápida (Windows / Linux / Mac)

1. Abra `index.html` no Chrome ou Edge (duplo clique ou arrastar para o navegador).
2. Escolha o modelo → preencha → Imprimir.

### Servidor local (recomendado)

```bash
# na pasta do projeto
npx --yes serve -l 4173
# ou
python3 -m http.server 4173 --bind 127.0.0.1
```

Abra `http://127.0.0.1:4173`.

## Estrutura

```
index.html      # página
css/styles.css  # visual + @media print
js/app.js       # fluxo, layouts e impressão
build/icon.png  # ícone
```

## Relação com o app Electron

Houve uma versão empacotada com Electron (Portable `.exe` / AppImage). Esta pasta é a **fonte web para impressos** — a mesma lógica de capas/etiquetas, sem instalador.

## Licença / uso

Uso interno da clínica / equipe.
