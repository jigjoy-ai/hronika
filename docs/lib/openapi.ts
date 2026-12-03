import { createOpenAPI } from 'fumadocs-openapi/server';

// The Hronika HTTP API, described in ../openapi.yaml.
export const openapi = createOpenAPI({
  input: ['./openapi.yaml'],
});
