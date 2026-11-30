// Instala a CLI da Tripo (se faltar) e esta skill no Claude Code e no Codex. Não pede nem grava chave nenhuma.
// Uso: node instalar.mjs
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const win = process.platform === "win32";
const rodar = (comando, opcoes = {}) => spawnSync(comando, { shell: true, encoding: "utf8", ...opcoes });

const maior = Number(process.versions.node.split(".")[0]);
if (maior < 20) {
  console.error(`✗ Node.js ${process.versions.node}: a CLI da Tripo precisa da versão 20 ou mais nova (https://nodejs.org).`);
  process.exit(1);
}
console.log(`✓ Node.js ${process.versions.node}`);

const atual = rodar("tripo --version");
if (atual.status === 0) {
  console.log(`✓ tripo-cli ${atual.stdout.trim()} já instalada (para atualizar: tripo update)`);
} else {
  console.log("… instalando a tripo-cli (npm install -g tripo-cli)");
  if (rodar("npm install -g tripo-cli", { stdio: "inherit" }).status !== 0) {
    console.error("✗ A instalação falhou. Veja a mensagem acima (no Linux/macOS pode faltar permissão para pacotes globais).");
    process.exit(1);
  }
  console.log("✓ tripo-cli instalada");
}

// copia a skill para onde cada agente procura; não apaga nada que a pessoa já tenha
for (const [agente, pasta] of [["Claude Code", ".claude"], ["Codex", ".codex"]]) {
  const destino = join(homedir(), pasta, "skills", "personagem-3d-tripo");
  const arquivo = join(destino, "SKILL.md");
  mkdirSync(destino, { recursive: true });
  if (existsSync(arquivo)) copyFileSync(arquivo, arquivo + ".anterior");
  copyFileSync(join(aqui, "SKILL.md"), arquivo);
  console.log(`✓ Skill instalada no ${agente}: ${destino}`);
}

console.log("\n… conferindo a instalação (tripo doctor; sem login ele vai avisar, é normal)");
rodar("tripo doctor", { stdio: "inherit" });

console.log(`
Próximos passos
1. Ainda não tem conta? Crie pelo link de convite (10% na primeira recarga da API):
   https://developers.tripo3d.ai/?invite=AWC2VSCG6Q
2. Login pelo navegador:  tripo login --region ov
3. Reabra a sua IA e peça:  "me coloque no meu jogo com 4 fotos usando a Tripo"
${win ? "\nSe o PowerShell recusar o comando tripo: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned" : ""}`);
