import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables from .env
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Expand body parsing limits for transferring base64-encoded images
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  const apiKey = process.env.GEMINI_API_KEY;

  // Lazy initialize Google GenAI SDK to prevent app crash on missing key at startup
  const getAiClient = () => {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined in Secrets.');
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasApiKey: !!apiKey });
  });

  // POST /api/generate-logo
  app.post('/api/generate-logo', async (req, res) => {
    try {
      const { companyName, description, industry, colors, style, size, aspectRatio } = req.body;

      if (!description) {
        return res.status(400).json({ error: 'Company description is required.' });
      }

      const ai = getAiClient();

      // Formulate a robust logo design prompt
      const brandContext = companyName ? `for the company/brand named "${companyName}"` : '';
      const industryContext = industry ? `operating in the "${industry}" sector` : '';
      const styleContext = style ? `in a beautiful, distinctive "${style}" aesthetic style` : 'in a modern aesthetic';
      const colorContext = colors ? `using the exact color scheme of: ${colors}` : 'using cohesive professional branding colors';

      const prompt = `Create a professional, high-end, modern, custom-designed company logo ${brandContext} ${industryContext}.
Core description & symbolism requested: "${description}".
Aesthetic details: "${styleContext}".
Color preferences: "${colorContext}".
Composition: A clean, centered logo icon, symbol, or emblem. Crisp minimalist vector design, solid simple flat background, perfectly balanced proportions, elegant. NO complex text or watermarks unless it is the company name "${companyName || ''}" integrated beautifully as part of the logo wordmark. Make it look like a real corporate identity logo, highly polished and vector-like.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio || '1:1',
            imageSize: size || '1K'
          }
        }
      });

      let logoBase64 = null;
      let fallbackText = '';

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            logoBase64 = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            break;
          } else if (part.text) {
            fallbackText += part.text;
          }
        }
      }

      if (logoBase64) {
        res.json({ imageUrl: logoBase64 });
      } else {
        res.status(500).json({
          error: 'The image generation model did not return image data. Verify your key has access to Paid Models.',
          details: fallbackText
        });
      }
    } catch (error: any) {
      console.error('Logo generation error:', error);
      res.status(500).json({
        error: error.message || 'Failed to generate logo.',
        details: error.stack
      });
    }
  });

  // POST /api/generate-video (Starts Veo Video Generation)
  app.post('/api/generate-video', async (req, res) => {
    try {
      const { imageBase64, mimeType, animationPrompt, aspectRatio } = req.body;

      if (!imageBase64) {
        return res.status(400).json({ error: 'Image base64 data is required for animation.' });
      }

      const ai = getAiClient();

      // Clean the base64 header if sent by the frontend
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

      const op = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: animationPrompt || 'A slow, beautiful panning animation showing the logo structure with light flares',
        image: {
          imageBytes: cleanBase64,
          mimeType: mimeType || 'image/png',
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio || '16:9'
        }
      });

      res.json({ operationName: op.name });
    } catch (error: any) {
      console.error('Video generation start error:', error);
      res.status(500).json({
        error: error.message || 'Failed to start video generation.',
        details: error.stack
      });
    }
  });

  // POST /api/video-status (Poll status of Veo Video Generation)
  app.post('/api/video-status', async (req, res) => {
    try {
      const { operationName } = req.body;

      if (!operationName) {
        return res.status(400).json({ error: 'operationName parameter is required.' });
      }

      const ai = getAiClient();

      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      res.json({
        done: updated.done,
        error: updated.error,
        metadata: updated.metadata
      });
    } catch (error: any) {
      console.error('Video status error:', error);
      res.status(500).json({ error: error.message || 'Failed to check video status.' });
    }
  });

  // POST /api/video-download (Downloads the generated video on backend proxy and streams to client)
  app.post('/api/video-download', async (req, res) => {
    try {
      const { operationName } = req.body;

      if (!operationName) {
        return res.status(400).json({ error: 'operationName parameter is required.' });
      }

      const ai = getAiClient();

      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      if (!updated.done) {
        return res.status(400).json({ error: 'Video generation is not completed yet.' });
      }

      if (updated.error) {
        return res.status(500).json({ error: updated.error.message || 'Video operation ended with an error.' });
      }

      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) {
        return res.status(500).json({ error: 'Video URI not found in the finished operation.' });
      }

      // Fetch the file from the Google CDN using our API key
      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey! },
      });

      if (!videoRes.ok) {
        return res.status(500).json({ error: `Failed to download video from CDN: ${videoRes.statusText}` });
      }

      const arrayBuffer = await videoRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', 'attachment; filename="animated-logo.mp4"');
      res.send(buffer);
    } catch (error: any) {
      console.error('Video download proxy error:', error);
      res.status(500).json({ error: error.message || 'Failed to download and proxy video file.' });
    }
  });

  // Integrate Vite Dev Server middleware in Development Mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve pre-built static files in dist directory
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
