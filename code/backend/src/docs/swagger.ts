import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nexis API',
      version: '1.0.0',
      description: 'Consumer-controlled AI memory layer. Learn from chats, carry preferences across ChatGPT, Claude, Gemini, and Mistral.',
    },
    servers: [{ url: '/', description: 'API root' }],
  },
  apis: [path.join(__dirname, 'openapi.*')],
};

const spec = swaggerJsdoc(options);

export function setupSwagger(app: import('express').Express, basePath = ''): void {
  app.use(`${basePath}/docs`, swaggerUi.serve, swaggerUi.setup(spec, {
    customCss: '.swagger-ui .topbar { display: none }',
  }));
  app.get(`${basePath}/docs.json`, (_, res) => res.json(spec));
}
