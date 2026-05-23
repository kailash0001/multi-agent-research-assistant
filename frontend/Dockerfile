FROM node:20-alpine

WORKDIR /app

COPY package.json ./

# Install dependencies allowing legacy peer dependencies (for React 19 rc)
RUN npm install --legacy-peer-deps

COPY . .

EXPOSE 3000

# Start development server or build and start. Default to dev for quick verification
CMD ["npm", "run", "dev"]
