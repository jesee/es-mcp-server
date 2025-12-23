#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Client } from "@elastic/elasticsearch";

// Elasticsearch client
let esClient;

// MCP Server
const server = new Server(
  {
    name: "elasticsearch-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Initialize Elasticsearch client
function initESClient() {
  const esHost = process.env.ES_HOST || "localhost:9200";
  const esUsername = process.env.ES_USERNAME;
  const esPassword = process.env.ES_PASSWORD;
  const esApiKey = process.env.ES_API_KEY;

  const clientConfig = {
    node: `http://${esHost}`,
    requestTimeout: 30000,
    sniffOnStart: true,
  };

  if (esApiKey) {
    clientConfig.auth = {
      apiKey: esApiKey,
    };
  } else if (esUsername && esPassword) {
    clientConfig.auth = {
      username: esUsername,
      password: esPassword,
    };
  }

  esClient = new Client(clientConfig);
}

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "es_health_check",
        description: "Check Elasticsearch cluster health",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "es_list_indices",
        description: "List all indices in the cluster",
        inputSchema: {
          type: "object",
          properties: {
            pattern: {
              type: "string",
              description: "Index pattern (default: '*')",
            },
          },
        },
      },
      {
        name: "es_create_index",
        description: "Create a new index",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
            mappings: {
              type: "object",
              description: "Index mappings (optional)",
            },
            settings: {
              type: "object",
              description: "Index settings (optional)",
            },
          },
          required: ["index"],
        },
      },
      {
        name: "es_delete_index",
        description: "Delete an index",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
          },
          required: ["index"],
        },
      },
      {
        name: "es_index_document",
        description: "Index a document",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
            id: {
              type: "string",
              description: "Document ID (optional, will be auto-generated if not provided)",
            },
            document: {
              type: "object",
              description: "Document content",
            },
          },
          required: ["index", "document"],
        },
      },
      {
        name: "es_get_document",
        description: "Get a document by ID",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
            id: {
              type: "string",
              description: "Document ID",
            },
          },
          required: ["index", "id"],
        },
      },
      {
        name: "es_search",
        description: "Search documents",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name or pattern",
            },
            query: {
              type: "object",
              description: "Search query DSL",
            },
            size: {
              type: "number",
              description: "Number of results to return (default: 10)",
            },
            from: {
              type: "number",
              description: "Starting offset (default: 0)",
            },
          },
          required: ["index"],
        },
      },
      {
        name: "es_update_document",
        description: "Update a document",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
            id: {
              type: "string",
              description: "Document ID",
            },
            document: {
              type: "object",
              description: "Partial document to update",
            },
          },
          required: ["index", "id", "document"],
        },
      },
      {
        name: "es_delete_document",
        description: "Delete a document",
        inputSchema: {
          type: "object",
          properties: {
            index: {
              type: "string",
              description: "Index name",
            },
            id: {
              type: "string",
              description: "Document ID",
            },
          },
          required: ["index", "id"],
        },
      },
      {
        name: "es_cluster_info",
        description: "Get cluster information",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (!esClient) {
      initESClient();
    }

    switch (name) {
      case "es_health_check":
        const health = await esClient.cluster.health();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(health, null, 2),
            },
          ],
        };

      case "es_list_indices":
        const indices = await esClient.cat.indices({
          format: "json",
          index: args.pattern || "*",
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(indices, null, 2),
            },
          ],
        };

      case "es_create_index":
        const createParams = {
          index: args.index,
        };
        if (args.mappings) {
          createParams.mappings = args.mappings;
        }
        if (args.settings) {
          createParams.settings = args.settings;
        }
        const createResult = await esClient.indices.create(createParams);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(createResult, null, 2),
            },
          ],
        };

      case "es_delete_index":
        const deleteResult = await esClient.indices.delete({
          index: args.index,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(deleteResult, null, 2),
            },
          ],
        };

      case "es_index_document":
        const indexParams = {
          index: args.index,
          body: args.document,
        };
        if (args.id) {
          indexParams.id = args.id;
        }
        const indexResult = await esClient.index(indexParams);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(indexResult, null, 2),
            },
          ],
        };

      case "es_get_document":
        const doc = await esClient.get({
          index: args.index,
          id: args.id,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(doc, null, 2),
            },
          ],
        };

      case "es_search":
        // 自动包装 query 参数：如果没有外层 query 键，自动添加
        let queryBody = args.query || { match_all: {} };
        if (!queryBody.query) {
          queryBody = { query: queryBody };
        }
        const searchParams = {
          index: args.index,
          body: queryBody,
        };
        if (args.size) {
          searchParams.size = args.size;
        }
        if (args.from) {
          searchParams.from = args.from;
        }
        const searchResult = await esClient.search(searchParams);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(searchResult, null, 2),
            },
          ],
        };

      case "es_update_document":
        const updateResult = await esClient.update({
          index: args.index,
          id: args.id,
          body: { doc: args.document },
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(updateResult, null, 2),
            },
          ],
        };

      case "es_delete_document":
        const deleteDocResult = await esClient.delete({
          index: args.index,
          id: args.id,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(deleteDocResult, null, 2),
            },
          ],
        };

      case "es_cluster_info":
        const info = await esClient.info();
        const nodes = await esClient.nodes.stats();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  cluster_info: info,
                  nodes_stats: nodes,
                },
                null,
                2
              ),
            },
          ],
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              error: error.message,
              details: error.meta?.body || error.stack,
            },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Elasticsearch MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});