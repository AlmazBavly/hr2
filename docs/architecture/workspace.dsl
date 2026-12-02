workspace "TalentMatch" "Подбор кандидатов по требованиям вакансий" {
    model {
        candidate = person "Кандидат" "Публикует резюме и отвечает на вопросы и приглашения."
        employer = person "Работодатель" "Публикует вакансии и приглашает кандидатов."

        talentMatch = softwareSystem "TalentMatch" {
            web = container "Веб-приложение" "Главная, вход, демо и кабинеты." "Next.js App Router, React, TypeScript"
            api = container "API" "Вход, профили, публикации, подбор, самооценки и приглашения." "NestJS, TypeScript, Prisma"
            database = container "База данных" "Аккаунты, профили и данные найма." "PostgreSQL" {
                tags "Database"
            }
        }

        candidate -> web "Пользуется кабинетом кандидата" "HTTP"
        employer -> web "Пользуется кабинетом работодателя" "HTTP"
        web -> api "Отправляет запросы авторизации и найма" "REST JSON; JWT Bearer на защищённых маршрутах"
        api -> database "Читает и сохраняет данные; проверяет пользователя и владельца записи" "Prisma / PostgreSQL"
    }

    views {
        container talentMatch "TalentMatchContainers" {
            title "TalentMatch — роли и контейнеры"
            include *
            autoLayout lr
        }

        dynamic talentMatch "HiringFlow" "Сценарий с самооценкой для авторизованных ролей." {
            title "TalentMatch — от публикации до принятия приглашения"
            candidate -> web "Публикует резюме"
            web -> api "POST /api/resumes"
            api -> database "Сохраняет резюме и рассчитывает совпадения с активными вакансиями"

            employer -> web "Публикует вакансию с требованиями и шаблоном вопросов"
            web -> api "POST /api/vacancies"
            api -> database "Сохраняет вакансию и рассчитывает совпадения с активными резюме"

            employer -> web "Открывает совпадение и отправляет вопросы"
            web -> api "Читает совпадение, создаёт и отправляет самооценку"
            api -> database "Проверяет владельца вакансии и сохраняет отправку"

            candidate -> web "Открывает вопросы и отвечает"
            web -> api "Читает самооценку и отправляет ответы"
            api -> database "Проверяет доступ и сохраняет ответы и статус одной транзакцией"

            employer -> web "Отправляет приглашение"
            web -> api "POST /api/matching/invitations"
            api -> database "Сохраняет приглашение PENDING"

            candidate -> web "Принимает приглашение"
            web -> api "PUT /api/matching/invitations/:id/status"
            api -> database "Проверяет владельца резюме и сохраняет ACCEPTED"
            autoLayout lr
        }

        styles {
            element "Database" {
                shape Cylinder
            }
        }
    }
}
