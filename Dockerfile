# Metacustom — imagem estática servida por nginx.
# Opcional: o Dokploy também tem o build type "Static" (não precisa deste arquivo).
# Use este Dockerfile se preferir o build type "Dockerfile" ou rodar em qualquer
# outra plataforma (Docker, Coolify, Railway, etc.).
FROM nginx:alpine

# remove a página padrão e copia o site (o .dockerignore exclui o que não serve)
RUN rm -rf /usr/share/nginx/html/*
COPY . /usr/share/nginx/html

EXPOSE 80
# nginx:alpine já sobe com CMD ["nginx", "-g", "daemon off;"]
