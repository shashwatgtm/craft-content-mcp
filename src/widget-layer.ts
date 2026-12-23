import { widgetTextSchema } from "./widget-text-schema.js";
import { composeResources } from "./resource-handlers.js";
import { WIDGET_ORIGIN } from "./widget-origin.js";
import { BUILD_PROFILE } from './build-profile.js';
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  type ReadResourceRequest,
  ReadResourceRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { widgetPayload } from "./widget-model.js";
import { WIDGET_HTML } from "./widget-document.js";
import { WIDGETS, widgetUri } from "./widget-registry.js";
import { legacyPanelName } from "./legacy-panel-addresses.js";
export function attachWidgets(server: Server): void {
  server.registerCapabilities({ resources: {} });
  if (BUILD_PROFILE.profile !== "wave") {
    // No extra tools, listings or tool wrappers on current and slice.
    server.setRequestHandler(ReadResourceRequestSchema, readWidget);
    return;
  }
  const register = server.setRequestHandler.bind(server);
  server.setRequestHandler = ((schema: any, handler: any) =>
    register(schema, async (request: any, extra: any) => {
      const result = await handler(request, extra);
      if (request.method === "tools/list")
        return {
          ...result,
          tools: result.tools.map((t: any) =>
            Object.prototype.hasOwnProperty.call(WIDGETS, t.name)
              ? {
                  ...t,
                  outputSchema: widgetTextSchema(t.outputSchema),
                  _meta: {
                    ...t._meta,
                    ui: {
                      ...t._meta?.ui,
                      resourceUri: widgetUri(t.name),
                      visibility: ["model"],
                    },
                    "openai/outputTemplate": widgetUri(t.name),
                  },
                }
              : t,
          ),
        };
      if (
        request.method === "tools/call" &&
        !result.isError &&
        Object.prototype.hasOwnProperty.call(WIDGETS, request.params.name)
      ) {
        const text = result.content
          ?.filter((c: any) => c.type === "text")
          .map((c: any) => c.text)
          .join("\n");
        if (typeof text === "string") {
          const display: any = { ...result.structuredContent, ...widgetPayload(request.params.name, WIDGETS[request.params.name], text) };
          const facts: any = { plainText: text };
          if (BUILD_PROFILE.payload === 'full') return { ...result, structuredContent: display };
          // Rich display data stays in the component; every host also gets the full text.
          const { structuredContent, ...plain } = result;
          return { ...plain, structuredContent: facts, _meta: { ...result._meta, ...display } };
        }
      }
      return result;
    })) as typeof server.setRequestHandler;
  const listWidgets = async () => ({
    resources: Object.entries(WIDGETS).map(([name, title]) => ({
      uri: widgetUri(name),
      name: title + " result",
      mimeType: "text/html;profile=mcp-app",
      description: name === "tam_sam_som_calculator" ? "Market sizing result; recalculate when the host enables tool calls." : "Result view with the complete source text.",
    })),
  });
  composeResources(server, listWidgets, readWidget);
}

async function readWidget(request: ReadResourceRequest) {
  const { uri } = request.params;
  const name = Object.keys(WIDGETS).find(key => widgetUri(key) === uri) ?? legacyPanelName(uri);
  if (!name)
    throw new McpError(ErrorCode.InvalidParams, "Unknown result resource");
  return {
    contents: [
      {
        uri,
        mimeType: "text/html;profile=mcp-app",
        text: WIDGET_HTML,
        _meta: {
          ui: {
            prefersBorder: true,
            ...(BUILD_PROFILE.domainEnabled && WIDGET_ORIGIN ? {domain: WIDGET_ORIGIN} : {}),
            csp: { connectDomains: [], resourceDomains: [] },
          },
          "openai/widgetDescription":
            WIDGETS[name] + " result with source text and table views.",
          "openai/widgetPrefersBorder": true,
          ...(BUILD_PROFILE.domainEnabled && WIDGET_ORIGIN ? {"openai/widgetDomain": WIDGET_ORIGIN} : {}),
          "openai/widgetCSP": { connect_domains: [], resource_domains: [] },
          "openai/ui": { availableDisplayModes: ["inline", "fullscreen"] },
        },
      },
    ],
  };
}
