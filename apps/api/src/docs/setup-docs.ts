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
    .setTitle('Logística API')
    .setDescription(
      [
        'API de la plataforma de logística: pedidos, repartidores y seguimiento.',
        '',
        'Para probar las rutas protegidas, ingresa con `POST /api/auth/login`, copia el `accessToken` y pégalo en la sección de autenticación.',
        '',
        'Con los datos de demostración puedes usar `operador@demo.test` / `demo-operador-123`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Token que devuelve el login o el registro.',
    })
    .addTag('Autenticación', 'Registro de organizaciones, login y perfil.')
    .addTag('Usuarios', 'Personas de la organización.')
    .addTag('Repartidores', 'Flota de la organización.')
    .addTag('Pedidos', 'Alta, asignación y estados de los pedidos.')
    .addTag('Seguimiento', 'Consulta pública para el destinatario.')
    .addTag('Estado', 'Disponibilidad de la API.')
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
      metaData: { title: 'Logística API' },
      showDeveloperTools: 'never',
      telemetry: false,
      agent: { disabled: true },
      mcp: { disabled: true },
      localization: { locale: 'es' },
      defaultHttpClient: { targetKey: 'js', clientKey: 'fetch' },
    }),
  );
};
