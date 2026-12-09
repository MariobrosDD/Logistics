import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

const DOCS_PATH = 'docs';
const SPEC_PATH = `${DOCS_PATH}/openapi.json`;

const operationId = (controllerKey: string, methodKey: string) => {
  const base = controllerKey.replace(/Controller$/, '');
  const name = base.charAt(0).toLowerCase() + base.slice(1);
  return `${name}${methodKey.charAt(0).toUpperCase()}${methodKey.slice(1)}`;
};

export const setupDocs = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle('Logistics API')
    .setDescription(
      [
        'Logistics platform API: orders, drivers and tracking.',
        '',
        'To try the protected routes, log in with `POST /api/auth/login`, copy the `accessToken` and paste it in the authentication section.',
        '',
        'With the demo data you can use `operator@demo.test` / `demo-operator-123`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Token returned by login or registration.',
    })
    .addTag('Authentication', 'Organization registration, login and profile.')
    .addTag('Users', 'People in the organization.')
    .addTag('Drivers', 'The organization fleet.')
    .addTag('Orders', 'Order creation, assignment and status.')
    .addTag('Tracking', 'Public lookup for the recipient.')
    .addTag('Health', 'API availability.')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: operationId,
  });

  SwaggerModule.setup(DOCS_PATH, app, document, {
    ui: false,
    raw: ['json'],
    jsonDocumentUrl: SPEC_PATH,
  });

  app.getHttpAdapter().get(
    `/${DOCS_PATH}`,
    apiReference({
      url: `/${SPEC_PATH}`,
      theme: 'purple',
      persistAuth: true,
      authentication: { preferredSecurityScheme: 'bearer' },
      hideClientButton: true,
      metaData: { title: 'Logistics API' },
      showDeveloperTools: 'never',
      telemetry: false,
      agent: { disabled: true },
      mcp: { disabled: true },
      defaultHttpClient: { targetKey: 'js', clientKey: 'fetch' },
    }),
  );
};
