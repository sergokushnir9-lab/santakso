#!/usr/bin/env bash
set -e

BASE_URL="https://raw.githubusercontent.com/sergokushnir9-lab/taxisan/main"

mkdir -p /var/www/oktub.ru/html/js
mkdir -p /var/www/oktub.ru/html/components
mkdir -p /var/www/oktub.ru/html/utils

curl -L "$BASE_URL/index.html" -o /var/www/oktub.ru/html/index.html
curl -L "$BASE_URL/style.css" -o /var/www/oktub.ru/html/style.css
curl -L "$BASE_URL/app.js" -o /var/www/oktub.ru/html/app.js

curl -L "$BASE_URL/js/main.js" -o /var/www/oktub.ru/html/js/main.js
curl -L "$BASE_URL/js/profile.js" -o /var/www/oktub.ru/html/js/profile.js
curl -L "$BASE_URL/js/passenger.js" -o /var/www/oktub.ru/html/js/passenger.js
curl -L "$BASE_URL/js/driver.js" -o /var/www/oktub.ru/html/js/driver.js
curl -L "$BASE_URL/js/delivery.js" -o /var/www/oktub.ru/html/js/delivery.js
curl -L "$BASE_URL/js/planned.js" -o /var/www/oktub.ru/html/js/planned.js

curl -L "$BASE_URL/components/passenger.html" -o /var/www/oktub.ru/html/components/passenger.html
curl -L "$BASE_URL/components/driver.html" -o /var/www/oktub.ru/html/components/driver.html
curl -L "$BASE_URL/components/profile.html" -o /var/www/oktub.ru/html/components/profile.html
curl -L "$BASE_URL/components/delivery.html" -o /var/www/oktub.ru/html/components/delivery.html
curl -L "$BASE_URL/components/planned.html" -o /var/www/oktub.ru/html/components/planned.html
curl -L "$BASE_URL/components/header.html" -o /var/www/oktub.ru/html/components/header.html
curl -L "$BASE_URL/components/menu.html" -o /var/www/oktub.ru/html/components/menu.html
curl -L "$BASE_URL/components/modals.html" -o /var/www/oktub.ru/html/components/modals.html

curl -L "$BASE_URL/utils/helpers.js" -o /var/www/oktub.ru/html/utils/helpers.js

echo "Оригинальный фронт восстановлен из GitHub."
