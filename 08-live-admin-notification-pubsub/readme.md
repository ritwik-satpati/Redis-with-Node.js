# 08 Live Admin Notification Pub-Sub

## Youtube Video - https://www.youtube.com/watch?v=0Y6PbN4NEz0

## Redis - https://redis.io/
## ExpressJS - https://expressjs.com/

## Requirements :
- NodeJs - https://nodejs.org/en/download
- Package Installer (anyone)
    - npm - https://www.npmjs.com/ 
    - bun - https://bun.sh/
    - yarn - https://yarnpkg.com/
    - pnpm - https://pnpm.io/
- WSL - `wsl --install`
- Docker Desktop - https://www.docker.com/products/docker-desktop/


### Will run redis on Docker Desktop !!!

### Run the project:
- `docker compose up`
- `bun install`
- `npm run dev`

## Helpline :
- Publisher → sends message in group
- Redis → acts like WhatsApp/Discord server
- Subscriber → receives group messages live
- `Note: Only Live active subscriber will receive the message.`