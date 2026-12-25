import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import express from 'express';

const specs = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FitLog API',
      version: '1.0.0',
      description: 'Minimal workout-sharing social API'
    },
    servers: [{ url: `http://localhost:${process.env.PORT}` }]
  },
  apis: ['./src/**/*.ts']
});

export const setupSwagger = (app: express.Application) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
};
