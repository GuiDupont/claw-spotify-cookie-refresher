FROM node:20-slim

# Install Chromium
RUN apt-get update && apt-get install -y chromium --no-install-recommends && rm -rf /var/lib/apt/lists/*

# Skip Puppeteer's bundled Chromium download
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Create output directory
RUN mkdir -p /output

COPY package.json ./
RUN npm install

COPY index.js ./

CMD ["node", "index.js"]
