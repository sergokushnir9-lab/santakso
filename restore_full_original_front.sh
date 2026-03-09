#!/usr/bin/env bash
set -e

BASE="https://raw.githubusercontent.com/sergokushnir9-lab/taxisan/main"
ROOT="/var/www/oktub.ru/html"

mkdir -p "$ROOT/js" "$ROOT/components" "$ROOT/utils"

curl -L "$BASE/index.html" -o "$ROOT/index.html"
curl -L "$BASE/style.css" -o "$ROOT/style.css"
curl -L "$BASE/app.js" -o "$ROOT/app.js"

curl -L "$BASE/js/main.js" -o "$ROOT/js/main.js"
curl -L "$BASE/js/profile.js" -o "$ROOT/js/profile.js"
curl -L "$BASE/js/passenger.js" -o "$ROOT/js/passenger.js"
curl -L "$BASE/js/driver.js" -o "$ROOT/js/driver.js"
curl -L "$BASE/js/delivery.js" -o "$ROOT/js/delivery.js"
curl -L "$BASE/js/planned.js" -o "$ROOT/js/planned.js"

curl -L "$BASE/components/passenger.html" -o "$ROOT/components/passenger.html"
curl -L "$BASE/components/driver.html" -o "$ROOT/components/driver.html"
curl -L "$BASE/components/profile.html" -o "$ROOT/components/profile.html"
curl -L "$BASE/components/delivery.html" -o "$ROOT/components/delivery.html"
curl -L "$BASE/components/planned.html" -o "$ROOT/components/planned.html"
curl -L "$BASE/components/header.html" -o "$ROOT/components/header.html"
curl -L "$BASE/components/menu.html" -o "$ROOT/components/menu.html"
curl -L "$BASE/components/modals.html" -o "$ROOT/components/modals.html"

curl -L "$BASE/utils/helpers.js" -o "$ROOT/utils/helpers.js"

echo "Оригинальный фронт полностью восстановлен"
