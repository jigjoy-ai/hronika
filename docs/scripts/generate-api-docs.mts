// Generates one MDX page per endpoint of openapi.yaml into content/docs/api-reference.
// Run with: npm run generate:api
import { generateFiles } from 'fumadocs-openapi';
import { createOpenAPI } from 'fumadocs-openapi/server';

const openapi = createOpenAPI({ input: ['./openapi.yaml'] });

void generateFiles({
  input: openapi,
  output: './content/docs/api-reference',
  per: 'operation',
  groupBy: 'tag',
  includeDescription: true,
});
