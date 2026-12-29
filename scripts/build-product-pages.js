#!/usr/bin/env node
/* As páginas da loja são geradas a partir de loja-src/. Este comando continua a ser o que se corre depois
 * de acrescentar uma avaliação ou mudar o catálogo (assets/shop-catalog.js): reconstrói e publica /loja/. */
const { execSync } = require("node:child_process");
const path = require("node:path");
const cwd = path.join(__dirname, "..", "loja-src");
execSync("npm ci --no-audit --no-fund && npm run publish-loja", { cwd, stdio: "inherit" });
