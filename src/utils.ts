import { Express, Request, Response, RequestHandler } from 'express'

import config from './config.json'
import axios from 'axios'
import middlewares from './middlewares/index.ts'
export const createHandler = (hostname: string, path: string, method: string) => {
  return async (req: Request, res: Response) => {
    try {
      // Ensure hostname has proper protocol
      let baseUrl = hostname;
      if (!hostname.startsWith('http://') && !hostname.startsWith('https://')) {
        baseUrl = `http://${hostname}`; // or https:// depending on your setup
      }

      let url = `${baseUrl}${path}`;

      // Replace URL parameters
      req.params && Object.keys(req.params).forEach(param => {
        url = url.replace(`:${param}`, req.params[param]);
      });

      const { data } = await axios({
        method,
        url,
        data: req.body,
        headers: {
          origin: 'http://localhost:8081',
          // Add other headers if needed
        }
      });

      res.json(data);
    } catch (err) {
      if (err instanceof axios.AxiosError) {
        return res.status(err.response?.status || 500).json({
          error: err?.response?.data
        });
      }
      return res.status(500).json({
        error: 'internal server error'
      });
    }
  };
}

/*type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head';
const methodMap: Record<HttpMethod, (app: Express, path: string, middleware: string[], handler: RequestHandler) => void> = {
  get: (app, path, middleware, handler) => app.get(path, middleware, handler),
  post: (app, path, middleware, handler) => app.post(path, middleware, handler),
  put: (app, path, middleware, handler) => app.put(path, middleware, handler),
  patch: (app, path, middleware, handler) => app.patch(path, middleware, handler),
  delete: (app, path, middleware, handler) => app.delete(path, middleware, handler),
  head: (app, path, middleware, handler) => app.head(path, middleware, handler),
  options: (app, path, middleware, handler) => app.options(path, middleware, handler)

}
*/
const getMiddleware = (names: string[]): RequestHandler[] => {
  return names.map(name => {
    if (!middlewares[name]) {
      throw new Error('Middleware not founf');
    }
    return middlewares[name]

  })
}
export const configureRoute = (app: Express) => {
  Object.entries(config.services).forEach(([name, service]) => {
    const hostname = service.url
    service.routes.forEach(route => {
      route.methods.forEach(method => {
        const normalizedMethod = method.toLowerCase()
        const middleware = getMiddleware(route.middlewares)
        /* if (normalizedMethod in methodMap) {
           const handler = createHandler(hostname, route.path, method)
           methodMap[normalizedMethod as HttpMethod](app, `/api${route.path}`, middleware, handler)
         }*/
        const handler = createHandler(hostname, route.path, method)
        app[method as keyof Express](`/api${route.path}`, middleware, handler)
      })
    })
  });
}
