# Инструкция по развертыванию TalentMatch

Этот документ содержит подробные инструкции по развертыванию платформы TalentMatch в различных окружениях.

## Требования к системе

### Минимальные требования:
- **Node.js** v16.0.0 или новее
- **PostgreSQL** v12 или новее
- **NPM** v7 или новее
- **Git** для клонирования репозитория

### Рекомендуемые требования:
- **Node.js** v18.0.0 или новее
- **PostgreSQL** v14 или новее
- **NPM** v8 или новее
- 2 ГБ RAM для разработки, 4+ ГБ для продакшена
- 10+ ГБ свободного места на диске

## Локальная среда разработки

### 1. Клонирование репозитория

```bash
git clone https://github.com/your-username/talentmatch.git
cd talentmatch
```

### 2. Настройка базы данных

Установите PostgreSQL и создайте базу данных:

```bash
# Создание базы данных
createdb talentmatch
```

### 3. Настройка бэкенда

```bash
# Переход в директорию бэкенда
cd hr-api

# Установка зависимостей
npm install

# Создание .env файла
cp .env.example .env

# Редактирование .env файла
# Измените DATABASE_URL, установите секретные ключи JWT

# Запуск миграций
npx prisma migrate dev

# Запуск сервера в режиме разработки
npm run start:dev
```

### 4. Настройка фронтенда

```bash
# Переход в директорию фронтенда
cd ../hr-app

# Установка зависимостей
npm install

# Создание .env.local файла
touch .env.local

# Добавьте в .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Запуск сервера в режиме разработки
npm run dev
```

## Производственное развертывание

### Вариант 1: Традиционное развертывание

#### 1. Настройка сервера

- Установите Node.js, NPM и PostgreSQL
- Настройте брандмауэр, разрешив доступ к портам 80, 443, 3000 (Next.js), 4000 (NestJS)
- Установите Nginx в качестве обратного прокси-сервера
- Получите SSL-сертификаты (например, с помощью Let's Encrypt)

#### 2. Настройка бэкенда

```bash
# Клонирование репозитория
git clone https://github.com/your-username/talentmatch.git
cd talentmatch/hr-api

# Установка зависимостей для продакшена
npm ci --production

# Настройка .env файла
cp .env.example .env
# Отредактируйте .env с настройками продакшена

# Запуск миграций
npx prisma migrate deploy

# Сборка приложения
npm run build

# Настройка и запуск через PM2
npm install -g pm2
pm2 start dist/main.js --name talentmatch-api
pm2 startup
pm2 save
```

#### 3. Настройка фронтенда

```bash
cd ../hr-app

# Установка зависимостей для продакшена
npm ci --production

# Создание .env.local для продакшена
echo "NEXT_PUBLIC_API_URL=https://api.yourdomain.com" > .env.local

# Сборка приложения
npm run build

# Запуск через PM2
pm2 start npm --name talentmatch-frontend -- start
pm2 save
```

#### 4. Настройка Nginx

Создайте конфигурацию для фронтенда и бэкенда:

```nginx
# /etc/nginx/sites-available/talentmatch-frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# /etc/nginx/sites-available/talentmatch-api
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируйте сайты и настройте SSL с помощью Certbot.

### Вариант 2: Развертывание с Docker

#### 1. Создание Dockerfile для бэкенда

Создайте файл `hr-api/Dockerfile`:

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma

EXPOSE 4000

CMD ["npm", "run", "start:prod"]
```

#### 2. Создание Dockerfile для фронтенда

Создайте файл `hr-app/Dockerfile`:

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npm", "start"]
```

#### 3. Создание docker-compose.yml

Создайте файл `docker-compose.yml` в корне проекта:

```yaml
version: '3'

services:
  database:
    image: postgres:14
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_PASSWORD: your_password
      POSTGRES_USER: postgres
      POSTGRES_DB: talentmatch
    networks:
      - app-network

  backend:
    build: ./hr-api
    ports:
      - "4000:4000"
    environment:
      DATABASE_URL: postgresql://postgres:your_password@database:5432/talentmatch
      JWT_ACCESS_SECRET: your_jwt_access_secret
      JWT_REFRESH_SECRET: your_jwt_refresh_secret
      PORT: 4000
      FRONTEND_URL: http://localhost:3000
    depends_on:
      - database
    networks:
      - app-network

  frontend:
    build: ./hr-app
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:4000/api
    depends_on:
      - backend
    networks:
      - app-network

networks:
  app-network:
    driver: bridge

volumes:
  postgres_data:
```

#### 4. Запуск с Docker Compose

```bash
# Создание и запуск всех контейнеров
docker-compose up -d

# Запуск миграций в контейнере бэкенда
docker-compose exec backend npx prisma migrate deploy
```

## Развертывание в облаке

### Вариант 1: Heroku

#### Бэкенд

```bash
# В директории hr-api
heroku create talentmatch-api
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_ACCESS_SECRET=your_jwt_access_secret
heroku config:set JWT_REFRESH_SECRET=your_jwt_refresh_secret
heroku config:set FRONTEND_URL=https://talentmatch-app.herokuapp.com

# Создайте Procfile
echo "web: npm run start:prod" > Procfile

# Деплой
git push heroku master

# Запуск миграций
heroku run npx prisma migrate deploy
```

#### Фронтенд

```bash
# В директории hr-app
heroku create talentmatch-app
heroku config:set NEXT_PUBLIC_API_URL=https://talentmatch-api.herokuapp.com/api

# Создайте Procfile
echo "web: npm start" > Procfile

# Деплой
git push heroku master
```

### Вариант 2: AWS

Для развертывания в AWS можно использовать:
- Amazon RDS для PostgreSQL
- Elastic Beanstalk для бэкенда и фронтенда
- Amazon S3 + CloudFront для статических ресурсов фронтенда
- Amazon ECR + ECS для контейнеризированного развертывания

Подробная инструкция по настройке AWS выходит за рамки этого документа, но общий принцип схож с описанными выше вариантами.

## Мониторинг и поддержка

### Логирование
- Используйте PM2 для мониторинга процессов: `pm2 monit`
- Настройте логирование в файлы с ротацией

### Резервное копирование
- Регулярно создавайте бэкапы базы данных:
  ```bash
  pg_dump -U postgres talentmatch > backup_$(date +%Y%m%d).sql
  ```

### Обновление
1. Остановите сервисы
2. Сделайте резервную копию данных
3. Обновите код из репозитория
4. Запустите миграции (если есть)
5. Перезапустите сервисы

## Проблемы и их решение

### Не удается подключиться к базе данных
- Проверьте параметры подключения в .env файле
- Убедитесь, что PostgreSQL запущен и доступен
- Проверьте настройки брандмауэра и разрешения

### Ошибки аутентификации
- Проверьте значения JWT_ACCESS_SECRET и JWT_REFRESH_SECRET
- Убедитесь, что токены не истекли
- Проверьте совпадение настроек CORS

### Проблемы с производительностью
- Настройте кэширование на уровне Nginx
- Оптимизируйте запросы к базе данных
- Рассмотрите возможность горизонтального масштабирования
