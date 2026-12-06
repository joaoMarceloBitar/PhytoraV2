#!/usr/bin/env node

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

function primeiroQueExiste(caminhos) {
  return caminhos.find((caminho) => caminho && fs.existsSync(caminho));
}

function locaisDoJbr() {
  switch (process.platform) {
    case "win32":
      return [
        path.join(process.env.ProgramFiles ?? "C:\\Program Files", "Android", "Android Studio", "jbr"),
        path.join(os.homedir(), "AppData", "Local", "Programs", "Android Studio", "jbr"),
      ];
    case "darwin":
      return ["/Applications/Android Studio.app/Contents/jbr/Contents/Home"];
    default:
      return ["/opt/android-studio/jbr", path.join(os.homedir(), "android-studio", "jbr")];
  }
}

function localPadraoDoSdk() {
  switch (process.platform) {
    case "win32":
      return path.join(os.homedir(), "AppData", "Local", "Android", "Sdk");
    case "darwin":
      return path.join(os.homedir(), "Library", "Android", "sdk");
    default:
      return path.join(os.homedir(), "Android", "Sdk");
  }
}

const env = { ...process.env };

const javaHome = primeiroQueExiste([process.env.PHYTORA_JAVA_HOME, ...locaisDoJbr()]);
if (javaHome) {
  env.JAVA_HOME = javaHome;
  console.log(`Usando JDK: ${javaHome}`);
} else {
  console.warn("JBR do Android Studio não encontrado; usando o JAVA_HOME do ambiente.");
}

if (!env.ANDROID_HOME) {
  const sdk = primeiroQueExiste([localPadraoDoSdk()]);
  if (sdk) env.ANDROID_HOME = sdk;
}

const filho = spawn("npx", ["expo", "run:android", ...process.argv.slice(2)], {
  env,
  stdio: "inherit",
  shell: process.platform === "win32",
});

filho.on("exit", (codigo) => process.exit(codigo ?? 1));
