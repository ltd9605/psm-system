import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { fileURLToPath } from "node:url";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PSM System API Documentation",
      version: "1.0.0",
      description: "Send X-PSM-API-Version: 2 for data/pagination envelopes and errors with code and message.",
    },
    servers: [
      {
        url: "/",
      },
    ],
    components: {
      parameters: {
        ApiVersion: {
          name: "X-PSM-API-Version",
          in: "header",
          description: "Select the v2 JSON format. Omit for the legacy format.",
          schema: { type: "string", enum: ["2"] },
        },
      },
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [fileURLToPath(new URL("../", import.meta.url)).replaceAll("\\", "/") + "**/*.js"],
};

export function setupSwagger(app) {
  const swaggerSpec = swaggerJSDoc(options);
  for (const definition of Object.values(swaggerSpec.paths)) {
    for (const method of ["get", "post", "put", "patch", "delete"]) {
      const operation = definition[method];
      if (operation) {
        operation.parameters = [
          ...(operation.parameters ?? []),
          { $ref: "#/components/parameters/ApiVersion" },
        ];
      }
    }
  }
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
