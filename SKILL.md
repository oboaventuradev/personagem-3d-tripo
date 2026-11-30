---
name: personagem-3d-tripo
description: Instala e configura a CLI da Tripo (IA 3D) e cria personagens 3D com esqueleto a partir de 4 fotos, prontos para Godot ou outra engine. Use quando a pessoa pedir para conectar a API da Tripo, instalar a Tripo, "me colocar no jogo", gerar personagem ou modelo 3D a partir de fotos, imagem ou texto, fazer rig (esqueleto) ou levar um GLB da Tripo para a Godot, mesmo que não cite a skill.
---

# Personagem 3D com a Tripo

Você vai guiar a pessoa do zero até o personagem dela dentro do jogo. Ela pode não ser programadora: rode você os comandos,
explique cada passo em uma frase simples e responda no idioma dela (o padrão é português do Brasil).

## Regras que protegem a pessoa

- **A chave da API nunca vai para o chat, para um arquivo do projeto nem para o Git.** O login pelo navegador salva a chave sozinho.
- **Criar conta, aceitar termos e pagar são ações dela.** Você mostra o link e espera.
- **Créditos custam dinheiro.** Antes de qualquer comando que gera, diga a estimativa e espere um "sim". Nunca repita uma geração paga por conta própria.
- **Fotos de pessoas** são enviadas para os servidores da Tripo. Confirme que a pessoa da foto autorizou.

## 1. Conta

Pergunte se ela já tem conta de desenvolvedor na Tripo. Se não tiver, peça para criar **por este link de convite**
(10% de desconto na primeira recarga da API):

https://developers.tripo3d.ai/?invite=AWC2VSCG6Q

O desconto vale para quem entra pelo link, então peça isso antes do login. Os créditos da API são separados dos do site Tripo Studio.
Quem criou este material é parceiro da Tripo; diga isso se ela perguntar sobre o link.

## 2. Instalar a CLI

Rode, a partir da pasta deste repositório:

```bash
node instalar.mjs
```

Ele confere o Node.js (20 ou mais novo), instala a `tripo-cli` se faltar, copia esta skill para as pastas do Claude Code e do Codex
e roda `tripo doctor`.

- Sem Node.js: peça autorização para instalar (Windows: `winget install OpenJS.NodeJS.LTS`; ou https://nodejs.org) e reabra o terminal.
- PowerShell recusando scripts (`tripo.ps1`): com o ok dela, `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (não precisa ser administrador) e reabra o terminal.

## 3. Login

Pergunte em qual site é a conta: `developers.tripo3d.ai` (região `ov`, o caso de quem está no Brasil e usou o link acima) ou
`developers.tripo3d.com` (região `cn`). Não adivinhe.

```bash
tripo login --region ov --no-wait
```

Repasse o endereço e o código que aparecerem. Quando a pessoa disser que autorizou, rode **o mesmo comando de novo** para concluir.
Depois confira:

```bash
tripo doctor
```

```bash
tripo balance
```

## 4. A documentação oficial manda

A própria CLI traz o guia atualizado para agentes. Leia antes de gerar, porque modelos, preços e opções mudam:

```bash
tripo docs --llm
```

Se algo abaixo divergir dele, siga o guia da CLI.

## 5. Personagem a partir de 4 fotos

Peça 4 fotos de **corpo inteiro**: frente, lado esquerdo, costas e lado direito. Mesma roupa e luz, fundo liso, em pé,
**braços afastados do corpo**, pernas separadas, nada nas mãos. Foto só do rosto vira um busto que não recebe esqueleto.

Primeiro simule (não envia nada e não gasta). A ordem dos arquivos importa:

```bash
tripo make frente.jpg esquerda.jpg costas.jpg direita.jpg --model tripo-v3.1 -p texture_quality=detailed -p face_limit=20000 --dry-run --json
```

Mostre `generation_credits_estimate` (em 11/2026 essa receita dava 40 créditos). Sem `--model`, a CLI usa o modelo P2, que
custa bem mais por geração: só use se ela escolher. Com o "sim", rode o mesmo comando trocando `--dry-run` por `--yes`, e abra o
`preview.png` para ela aprovar. Guarde o `task_id` do personagem.

## 6. Esqueleto

A checagem diz se dá para animar:

```bash
tripo anim check <task_id_do_personagem> --json
```

Se `riggable` for verdadeiro, avise que o esqueleto é cobrado (cerca de 25 créditos em 11/2026) e, com o "sim":

```bash
tripo anim rig <task_id_do_personagem> --rig-type biped --spec mixamo --out-format glb --json
```

`mixamo` usa os nomes de ossos mais comuns, o que facilita reaproveitar animações. Se ela quiser animações prontas
(andar, correr, parado), ofereça o `tripo anim retarget` com `preset:idle preset:walk preset:run`; cada animação é cobrada,
então veja o guia e confirme antes.

## 7. Dentro da Godot

1. Copie o `.glb` para a pasta do projeto (ex.: `res://personagem/`). A Godot importa sozinha.
2. Abra o GLB numa cena e confira escala (a Tripo costuma entregar com cerca de 1 m no maior eixo), pés no chão e para que lado ele olha.
3. Teste a postura **parado, andando e correndo**, de frente e de lado.

Se ao aplicar animações de outro esqueleto os **ombros subirem para o pescoço**, as mãos virarem para trás ou o pescoço entortar,
o problema é o mapeamento dos ossos, não o modelo: confira a correspondência das clavículas, do pescoço e das falanges
(importador com `BoneMap`/`SkeletonProfileHumanoid`), preservando a inclinação natural da clavícula e do pescoço.

Para outra engine, use `tripo make <task_id> --then convert:fbx`.

## Quando algo falhar

| Sintoma | O que fazer |
|---|---|
| Saída 3 (login) | `tripo doctor` mostra o motivo, inclusive região errada |
| Saída 4 (sem créditos) | Pare. Mostre o link de recarga (`tripo topup`) e espere |
| Erro de rede no envio | Confira `tripo balance` e `tripo history` antes de repetir: a tarefa pode ter sido criada |
| Geração pronta sem download | `tripo task get <task_id> --download`, sem gerar de novo |
