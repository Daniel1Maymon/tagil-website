Uncaught Error: ENOENT: no such file or directory, open '/Users/secondbite/Tagil website/.next/server/app/[locale]/(admin)/admin/products/page.js'
    at Object.readFileSync (node:fs:442:20)
    at loadSource (node:internal/modules/cjs/loader:1581:17)
    at Object..js (node:internal/modules/cjs/loader:1700:44)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at Function._load (node:internal/modules/cjs/loader:1108:12)
    at TracingChannel.traceSync (node:diagnostics_channel:322:14)
    at wrapModuleLoad (node:internal/modules/cjs/loader:220:24)
    at Module.<anonymous> (node:internal/modules/cjs/loader:1311:12)
    at mod.require (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/require-hook.js:68:28)
    at require (node:internal/modules/helpers:136:16)
    at requirePage (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/require.js:99:80)
    at loadComponentsImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/load-components.js:132:57)
    at async DevServer.findPageComponentsImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/next-server.js:899:36)
    at async DevServer.findPageComponents (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/dev/next-dev-server.js:706:16)
    at async DevServer.renderPageComponent (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/base-server.js:1460:24)
    at async DevServer.renderToResponseImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/base-server.js:1514:32)
    at async DevServer.pipeImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/base-server.js:1025:25)
    at async NextNodeServer.handleCatchallRenderRequest (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/next-server.js:393:17)
    at async DevServer.handleRequestImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/base-server.js:916:17)
    at async (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/dev/next-dev-server.js:400:20)
    at async Span.traceAsyncFn (file:///Users/secondbite/Tagil website/node_modules/next/dist/trace/trace.js:157:20)
    at async DevServer.handleRequest (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/dev/next-dev-server.js:396:24)
    at async invokeRender (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/lib/router-server.js:240:21)
    at async handleRequest (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/lib/router-server.js:437:24)
    at async requestHandlerImpl (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/lib/router-server.js:485:13)
    at async Server.requestListener (file:///Users/secondbite/Tagil website/node_modules/next/dist/server/lib/start-server.js:226:13)



    when adding a new item to the cart, the cart icon doesn't change (should show the number of items)

    When clicking on "change language" button, the Hebrew and English get mixed (some button in Hebrew, some in English)

    when clicking on "בצע הזמנה" button, nothing heppened (the client should getting Order confirmation notification and the admin should see the order on the dashboard)

    