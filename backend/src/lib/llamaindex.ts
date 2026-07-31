import { MistralAI, MistralAIEmbedding } from '@llamaindex/mistral';
import { Settings } from 'llamaindex';

Settings.llm = new MistralAI({
  model: 'mistral-small-latest',
  apiKey: process.env.MISTRAL_API_KEY,
});

Settings.embedModel = new MistralAIEmbedding({
  apiKey: process.env.MISTRAL_API_KEY,
});
