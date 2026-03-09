#!/usr/bin/env bash
set -e

BASE="https://raw.githubusercontent.com/sergokushnir9-lab/taxisan/main/components"
DIR="/var/www/oktub.ru/html/components"

mkdir -p $DIR

curl -L "$BASE/passenger.html" -o $DIR/passenger.html
curl -L "$BASE/driver.html" -o $DIR/driver.html
curl -L "$BASE/profile.html" -o $DIR/profile.html
curl -L "$BASE/delivery.html" -o $DIR/delivery.html
curl -L "$BASE/planned.html" -o $DIR/planned.html
curl -L "$BASE/header.html" -o $DIR/header.html
curl -L "$BASE/menu.html" -o $DIR/menu.html
curl -L "$BASE/modals.html" -o $DIR/modals.html

echo "components восстановлены"
