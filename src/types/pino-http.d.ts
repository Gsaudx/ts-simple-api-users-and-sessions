declare module 'pino-http' {
  import { Logger } from 'pino'
  import { IncomingMessage, ServerResponse } from 'http'
  interface Options {
    logger?: Logger
    genReqId?: (req: IncomingMessage) => string
    customLogLevel?: (req: IncomingMessage, res: ServerResponse, err?: Error) => string
  }
  function pinoHttp(opts?: Options): any
  export default pinoHttp
}
