export default () => ({
  database: {
    url: process.env.DATABASE_URL,
  },
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
  },
  app: {
    port: parseInt(process.env.PORT as string, 10) || 3000,
    env: process.env.NODE_ENV || 'development',
  },
});
