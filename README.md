# 🚌 GoTransit

O **GoTransit** é um aplicativo mobile de rastreamento de ônibus desenvolvido com **React Native (Expo)** como Trabalho de Conclusão de Curso (TCC) do curso de **Análise e Desenvolvimento de Sistemas** do IFBA, Campus Irecê.

O projeto oferece acompanhamento **em tempo real** do transporte público em cidades de pequeno porte, facilitando o acesso a informações como localização dos ônibus, rotas, horários e pontos de parada.

---

## 📱 Sobre o Projeto

O GoTransit foi idealizado para melhorar a experiência de mobilidade urbana, permitindo que passageiros acompanhem o transporte público de forma prática e intuitiva, enquanto motoristas e administradores possuem ferramentas para gerenciamento operacional.

A aplicação é dividida em três perfis principais:

- 👤 Passageiros
- 🚌 Motoristas
- 🛠 Administradores

---

## 🚀 Funcionalidades

### 👤 Passageiros

- 📍 **Rastreamento em tempo real** dos ônibus em mapa interativo
- 📌 **Pontos próximos** filtrados pela localização do usuário
- 🗺 Visualização de **pontos, ônibus, rotas e horários**
- 🧭 **Rota a pé até a parada** escolhida
- ⭐ **Paradas e ônibus favoritos**
- 🔔 **Notificações push** quando um ônibus se aproxima de uma parada favorita, mesmo com o app fechado
- ⭐ Avaliação dos ônibus

---

### 🚌 Motoristas

- ▶️ **Início e finalização de rotas**
- 📍 **Transmissão da localização** do veículo, inclusive em segundo plano
- 🔄 **Avanço automático das paradas** do itinerário
- ⏱ **Tempo estimado de chegada** à próxima parada

---

### 🛠 Administradores

- 👥 **Gerenciamento de usuários** (edição de permissões e bloqueio)
- 🚏 **Cadastro e edição de pontos de parada**
- 🚍 **Cadastro e gerenciamento de ônibus**
- 🕒 **Gerenciamento de rotas e horários**

---

## 🛠 Tecnologias Utilizadas

### 📱 Frontend

- React Native (Expo)
- TypeScript

### 🗄 Backend & Infraestrutura

- Supabase (PostgreSQL, Auth com Google, Realtime e Edge Functions)
- Expo Notifications + Firebase Cloud Messaging (notificações push)

### 🗺 Mapas e Rotas

- Leaflet com mapas do OpenStreetMap
- OSRM (cálculo de rotas e tempo estimado de chegada)

### 📦 Gerenciamento de Pacotes

- Yarn

---

## ▶️ Como Executar

Pré-requisitos: Node.js, Yarn, [Supabase CLI](https://supabase.com/docs/guides/cli) e um dispositivo ou emulador Android.

```bash
cd mobile
yarn install

# Copie o arquivo de exemplo e preencha com os dados do seu projeto Supabase e do Google OAuth
cp .env.example .env

# Banco de dados local com as migrações do projeto
supabase start
supabase db reset

# Inicie o app
yarn start
```

Para gerar um build Android, use `yarn preview:android` (requer conta no EAS).

---

## 📄 Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).

---

🚌 _Facilitando a mobilidade urbana com tecnologia._ 🚏
