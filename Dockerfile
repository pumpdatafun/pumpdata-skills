# The pumpdata MCP server over stdio (mcp/server.mjs): forwards to the hosted server at https://pumpdata.fun/mcp.
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY mcp ./mcp
ENTRYPOINT ["node", "mcp/server.mjs"]
