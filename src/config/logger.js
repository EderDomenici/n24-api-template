import pino from 'pino';

const loggerOptions = {
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
};

if (process.env.NODE_ENV !== 'production') {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
      ignore: 'pid,hostname',
    },
  };
}

loggerOptions.redact = {
  paths: [
    'req.headers.authorization',
    'req.headers.cookie',
    'req.body.password',
    'password',
  ],
  censor: '**REDACTED**',
};

const logger = pino(loggerOptions);

export default logger;
