#!/usr/bin/env bash
# Copia os jogos da app (repositório kuris-android) para a pasta jogos/ do site.
# Uso: scripts/atualizar-jogos.sh [caminho para o kuris-android]
set -euo pipefail
APP="${1:-../kuris-android}"
SITE="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$APP/www/index.html" ] || { echo "Não encontro $APP/www/index.html"; exit 1; }

rm -rf "$SITE/jogos"
cp -R "$APP/www" "$SITE/jogos"
cp "$SITE/scripts/site-jogos.js" "$SITE/jogos/js/site-jogos.js"
# Liga o script do site no fim do menu dos jogos.
sed -i.bak 's#<script src="js/voltar.js"></script>#<script src="js/voltar.js"></script><script src="js/site-jogos.js"></script>#' "$SITE/jogos/index.html"
rm -f "$SITE/jogos/index.html.bak"
grep -q 'site-jogos.js' "$SITE/jogos/index.html" || { echo "Aviso: não consegui ligar site-jogos.js ao menu"; exit 1; }
echo "Jogos copiados de $APP ($(git -C "$APP" rev-parse --short HEAD 2>/dev/null || echo '?'))."
